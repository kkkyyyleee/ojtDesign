## 파일이름 및 폴더이름 규칙

케밥 케이스만 사용 ex) case-bob.vue, case-bob.ts

## 프로젝트 구조

```
public/                            # 그대로 서빙되는 정적 파일
.vscode/
├── mcp.json
└── settings.json
vite.config.ts                     # Vite 전역 설정
index.html                         # SPA HTML 엔트리
main.ts                            # Vue 앱 생성/플러그인 설치 엔트리
router.ts                          # vue-router 라우트 테이블과 인증 가드
app.vue                            # 앱 최상위 엔트리
assets/                            # 빌드 파이프라인을 거치는 정적 리소스
├── images/                        # 이미지 파일 모음
├── lottie/                        # Lottie 애니메이션 JSON
├── main.scss                      # 전역 SCSS 스타일
├── theme.scss                     # 디자인 토큰 SCSS
└── typography.scss                # 타이포그래피 SCSS
layouts/                           # 라우터에서 사용하는 Vue 레이아웃
├── default.vue                    # 기본 레이아웃
└── default-layout.vue             # 로그인 이후 공통 앱 레이아웃
pages/                             # vue-router 라우트 컴포넌트
├── index.vue                      # 기본 진입 페이지
├── login.vue                      # 공개 페이지 예시
├── auth/                          # 인증 콜백 페이지
├── me/                            # 내 업무 페이지
├── projects/                      # 프로젝트 페이지
└── worklogs/                      # 작업일지 페이지
plugins/                           # Vue 앱 플러그인 설치 함수
features/                          # 도메인/기능 단위
├── logged/
│   └── [도메인]/                  # 도메인 이름
│       ├── api/                   # 도메인에서만 사용하는 API Wrapper 메서드 정의
│       ├── composables/           # 도메인에서만 사용하는 Composable 정의
│       ├── components/            # 도메인에서만 사용하는 재사용 가능한 UI 정의
│       ├── types/                 # 도메인에서만 사용하는 Type 정의
│       ├── constants/             # 도메인에서만 사용하는 상수 정의
│       └── utils/                 # 도메인에서만 사용하는 Util 메서드 정의
└── public/
    ├── api/                       # 인증/공개 영역에서만 사용하는 API Wrapper 메서드 정의
    ├── composables/               # 인증/공개 영역에서만 사용하는 Composable 정의
    ├── components/                # 인증/공개 영역에서만 사용하는 재사용 가능한 UI 정의
    ├── types/                     # 인증/공개 영역에서만 사용하는 Type 정의
    ├── constants/                 # 인증/공개 영역에서만 사용하는 상수 정의
    └── utils/                     # 인증/공개 영역에서만 사용하는 Util 메서드 정의
models/                            # 생성 모델 또는 외부 스키마 산출물 자리
swagger/                           # API 문서/생성 템플릿 자리
shared/                            # 공통 단위
├── api/                           # 도메인 2개 이상에서 사용되는 API Wrapper 메서드 정의
├── composables/                   # 공통으로 사용되는 Composable 정의
├── components/                    # 공통으로 사용되는 Vue 컴포넌트 정의
│   ├── button/                    # 공용 UI primitive 컴포넌트
│   ├── input/                     # 공용 UI primitive 컴포넌트
│   ├── table/                     # 공용 Table/DataTable 컴포넌트
│   └── [component-name].vue        # 업무 패턴 재사용 컴포넌트
├── helpers/                       # 공통 순수 함수 및 외부 라이브러리 래퍼 정의
├── types/                         # 공통으로 사용되는 Type 정의
├── constants/                     # 공통으로 사용되는 상수 정의
├── workers/                       # Web Worker 정의
└── stores/                        # Pinia store 정의
```

## 공통 모듈 배치 규칙

- Vue 컴포넌트는 `components` 아래에 둔다.
- 기능 도메인 전용 컴포넌트는 `features/[scope]/[domain]/components`에 둔다.
- 여러 도메인에서 재사용하는 Vue 컴포넌트는 `shared/components`에 둔다.
- 공용 UI primitive도 Vue 컴포넌트이므로 `shared/components/[primitive-name]`에 둔다.
- Vue 컴포넌트가 아닌 공통 함수, 순수 유틸, 외부 라이브러리 래퍼는 `shared/helpers`에 둔다.
- 예: SweetAlert 래퍼는 Vue 컴포넌트가 아니므로 `shared/helpers/sweet-alert.ts`에 둔다.
- `shared/ui`는 신규 공통 Vue 컴포넌트 위치로 사용하지 않는다.

## 스타일 파일 배치 규칙

- 전역 스타일은 `assets/main.scss`에서 진입한다.
- 디자인 토큰은 `assets/theme.scss`, 타이포그래피 규칙은 `assets/typography.scss`에 둔다.
- 컴포넌트 전용 스타일은 Vue SFC의 `<style scoped lang="scss">`를 우선 사용한다.
- 여러 컴포넌트에서 공유되는 SCSS partial이 필요하면 `assets/styles` 아래에 케밥 케이스 파일명으로 둔다.
- 유틸리티 클래스 기반 전용 파일과 설정은 신규 구조에 포함하지 않는다.

## Vue Router 라우팅 규칙

`pages` 구조는 `router.ts`의 라우트 테이블에 명시적으로 연결한다.

- 폴더 구조는 URL 구조와 맞추되, 실제 매핑은 `router.ts`가 담당한다.
- `index.vue`는 해당 경로의 기본 페이지다.
- 동적 세그먼트는 `[id].vue`, `[project-id].vue`처럼 파일명 또는 폴더명으로 표현한다.
- 중첩 라우트는 폴더로 표현하고 `router.ts`에 path를 등록한다. 예: `pages/projects/[project-id]/tasks.vue` -> `/projects/:project-id/tasks`
- 레이아웃은 `layouts`에 두고, `router.ts`의 route meta 또는 `app.vue`에서 선택한다.
- 인증/인가 같은 라우트 접근 제어는 `router.ts`의 전역 guard에서 처리한다.
- 라우트 전용 구현물은 해당 도메인의 `features` 내부에 두고, 여러 곳에서 재사용되면 `shared` 또는 `components`, `composables`로 승격한다.

권장 예시

- `pages/login.vue`: 로그인 이전 공개 페이지
- `layouts/default-layout.vue`: 로그인 이후 공통 앱 레이아웃
- `pages/[route-name]/index.vue`: 일반 페이지
- `pages/[route-name]/[entity-id].vue`: 동적 상세 페이지
