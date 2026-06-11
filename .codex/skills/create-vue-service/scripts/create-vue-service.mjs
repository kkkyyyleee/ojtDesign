#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'

const args = process.argv.slice(2)
const force = args.includes('--force')
const projectArg = args.find((arg) => !arg.startsWith('--'))

if (!projectArg) {
  console.error('Usage: create-vue-service.mjs <project-name-or-path> [--force]')
  process.exit(1)
}

const targetDir = resolve(projectArg)
const projectName = basename(targetDir) || 'vue-service'
const parentDir = dirname(targetDir)

if (existsSync(targetDir) && readdirSync(targetDir).length > 0) {
  if (!force) {
    console.error(`Target directory is not empty: ${targetDir}`)
    console.error('Re-run with --force only if overwriting is intended.')
    process.exit(1)
  }
  rmSync(targetDir, { recursive: true, force: true })
}

mkdirSync(parentDir, { recursive: true })

run('pnpm', ['create', 'vite@latest', projectName, '--template', 'vue-ts'], parentDir)
run('pnpm', ['add', 'pinia', 'vue-router@4', 'axios'], targetDir)
run(
  'pnpm',
  [
    'add',
    '-D',
    'tailwindcss',
    '@tailwindcss/vite',
    '@musma/eslint-config-vue',
    'prettier',
    'prettier-plugin-tailwindcss',
    'lint-staged',
  ],
  targetDir,
)

rmSync(join(targetDir, 'src'), { recursive: true, force: true })
rmSync(join(targetDir, 'README.md'), { force: true })

createDirectories(targetDir)
writeProjectFiles(targetDir, projectName)
updatePackageJson(targetDir)

run('pnpm', ['install'], targetDir)

console.log(`Created Vue service project at ${targetDir}`)
console.log('Next: cd into the project and run `pnpm lint` and `pnpm build`.')

function run(command, commandArgs, cwd = process.cwd()) {
  const shell = process.env.SHELL || '/bin/sh'
  const script = [command, ...commandArgs].map(shellQuote).join(' ')

  execFileSync(shell, ['-lc', script], {
    cwd,
    stdio: 'inherit',
  })
}

function shellQuote(value) {
  return `'${String(value).replaceAll("'", "'\\''")}'`
}

function createDirectories(root) {
  const dirs = [
    'public',
    '.vscode',
    'assets/images',
    'assets/lottie',
    'layouts',
    'pages',
    'plugins',
    'features/logged/example/api',
    'features/logged/example/composables',
    'features/logged/example/components',
    'features/logged/example/types',
    'features/logged/example/constants',
    'features/logged/example/utils',
    'features/public/api',
    'features/public/composables',
    'features/public/components',
    'features/public/types',
    'features/public/constants',
    'features/public/utils',
    'models',
    'swagger',
    'shared/api',
    'shared/composables',
    'shared/components',
    'shared/helpers',
    'shared/types',
    'shared/constants',
    'shared/workers',
    'shared/stores',
  ]

  for (const dir of dirs) {
    mkdirSync(join(root, dir), { recursive: true })
  }

  const gitkeepDirs = [
    'public',
    'assets/images',
    'assets/lottie',
    'plugins',
    'features/logged/example/api',
    'features/logged/example/composables',
    'features/logged/example/components',
    'features/logged/example/types',
    'features/logged/example/constants',
    'features/logged/example/utils',
    'features/public/api',
    'features/public/composables',
    'features/public/components',
    'features/public/types',
    'features/public/constants',
    'features/public/utils',
    'models',
    'swagger',
    'shared/composables',
    'shared/components',
    'shared/helpers',
    'shared/types',
    'shared/constants',
    'shared/workers',
  ]

  for (const dir of gitkeepDirs) {
    writeFileSync(join(root, dir, '.gitkeep'), '')
  }
}

function writeProjectFiles(root, name) {
  write(root, '.env.example', 'VITE_API_BASE_URL=/api\n')
  write(
    root,
    'index.html',
    `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${name}</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/main.ts"></script>
  </body>
</html>
`,
  )
  write(
    root,
    'main.ts',
    `import { createApp } from 'vue'

import App from '@/app.vue'
import router from '@/router'
import { createAppPinia } from '@/shared/stores/pinia'
import '@/assets/tailwind.css'
import '@/assets/main.css'
import '@/assets/theme.css'
import '@/assets/typography.css'

const app = createApp(App)

app.use(createAppPinia())
app.use(router)

app.mount('#app')
`,
  )
  write(
    root,
    'app.vue',
    `<script setup lang="ts">
import { RouterView } from 'vue-router'

import DefaultLayout from '@/layouts/default.vue'
</script>

<template>
  <DefaultLayout>
    <RouterView />
  </DefaultLayout>
</template>
`,
  )
  write(
    root,
    'router.ts',
    `import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('@/pages/index.vue') },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/not-found.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
`,
  )
  write(
    root,
    'vite.config.ts',
    `import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('.', import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
})
`,
  )
  write(
    root,
    'eslint.config.js',
    `import musmaVueConfig from '@musma/eslint-config-vue'

export default musmaVueConfig
`,
  )
  write(
    root,
    'tsconfig.json',
    `{
  "compilerOptions": {
    "ignoreDeprecations": "6.0",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  },
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
`,
  )
  write(
    root,
    'tsconfig.app.json',
    `{
  "extends": "@vue/tsconfig/tsconfig.dom.json",
  "include": ["**/*.ts", "**/*.vue", "vite-env.d.ts"],
  "exclude": ["dist", "node_modules"],
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "ignoreDeprecations": "6.0",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
`,
  )
  write(
    root,
    'tsconfig.node.json',
    `{
  "include": ["vite.config.*", "eslint.config.*"],
  "compilerOptions": {
    "noEmit": true,
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "types": ["node"]
  }
}
`,
  )
  write(root, 'vite-env.d.ts', '/// <reference types="vite/client" />\n')
  write(root, 'assets/tailwind.css', '@import "tailwindcss";\n')
  write(root, 'assets/main.css', '/* Global CSS entry point. */\n')
  write(root, 'assets/theme.css', '/* Project design tokens. */\n')
  write(root, 'assets/typography.css', '/* Project typography rules. */\n')
  write(
    root,
    'layouts/default.vue',
    `<template>
  <slot />
</template>
`,
  )
  write(
    root,
    'layouts/default-layout.vue',
    `<template>
  <div class="min-h-screen bg-white text-slate-950">
    <slot />
  </div>
</template>
`,
  )
  write(
    root,
    'pages/index.vue',
    `<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { useAppStore } from '@/shared/stores/app'

const appStore = useAppStore()
const { initialized } = storeToRefs(appStore)
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
    <p class="text-sm font-medium text-slate-500">Vue service</p>
    <h1 class="mt-3 text-4xl font-semibold tracking-normal text-slate-950">
      Ready to build
    </h1>
    <p class="mt-4 max-w-2xl text-base leading-7 text-slate-600">
      Vite, Vue 3, Pinia, Vue Router, Tailwind CSS, axios, ESLint, and
      lint-staged are configured.
    </p>
    <p class="mt-6 text-sm text-slate-500">Initialized: {{ initialized }}</p>
  </main>
</template>
`,
  )
  write(
    root,
    'pages/not-found.vue',
    `<template>
  <main class="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
    <p class="text-sm font-medium text-slate-500">404</p>
    <h1 class="mt-3 text-4xl font-semibold tracking-normal text-slate-950">
      Page not found
    </h1>
  </main>
</template>
`,
  )
  write(
    root,
    'shared/stores/pinia.ts',
    `import { createPinia } from 'pinia'

export function createAppPinia() {
  return createPinia()
}
`,
  )
  write(
    root,
    'shared/stores/app.ts',
    `import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    initialized: true,
  }),
})
`,
  )
  write(
    root,
    'shared/api/http.ts',
    `import { create } from 'axios'

export const http = create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  withCredentials: true,
})
`,
  )
  write(root, 'shared/api/index.ts', `export { http } from './http'\n`)
  write(root, '.vscode/settings.json', `{}\n`)
  write(root, '.vscode/mcp.json', `{}\n`)
}

function updatePackageJson(root) {
  const packagePath = join(root, 'package.json')
  const pkg = JSON.parse(readFileSync(packagePath, 'utf8'))

  pkg.scripts = {
    dev: 'vite --host 0.0.0.0 --port 5173',
    build: 'vue-tsc --noEmit && vite build',
    preview: 'vite preview --host 0.0.0.0 --port 5173',
    lint: 'eslint "**/*.{ts,vue}" --fix',
    'lint:staged': 'lint-staged',
    'type-check': 'vue-tsc --noEmit',
  }
  pkg['lint-staged'] = {
    '*.{js,jsx,ts,tsx,vue}': 'eslint --fix',
    '*.{css,html,json,md,yml,yaml}': 'prettier --write',
  }
  pkg.packageManager = `pnpm@${getPnpmVersion()}`

  writeFileSync(packagePath, `${JSON.stringify(pkg, null, 2)}\n`)
}

function getPnpmVersion() {
  return execFileSync(process.env.SHELL || '/bin/sh', ['-lc', 'pnpm --version'], {
    encoding: 'utf8',
  }).trim()
}

function write(root, path, content) {
  writeFileSync(join(root, path), content)
}
