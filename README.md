# BlockTrade

조건·지표·주문을 **블록으로 조립**해 가상자산 매매 전략을 만들고, 검증 → 승인 → 모의 운영까지 한 흐름으로 관리하는 웹/앱(PWA)입니다.

```text
블록 조립(또는 AI 대화) → 서버 검증 → 불변 버전 저장 → 독립 승인 → 주문 전 위험검사 → 모의·섀도 운용
```

> 지금 공개된 버전은 **실제 주문과 결제가 잠긴 데모**입니다. 고객 자산과 출금 권한을 보관하지 않는 비수탁형 구조이며, 실제 API 키를 넣어 실거래를 시작하면 안 됩니다.
> 이 저장소의 문서는 제품·기술 설계 자료이고 법률·투자 자문이 아닙니다.

- 배포: https://blocktrade-webapp.popmin07.chatgpt.site (로그인 필요)
- 화면 설계(Figma): https://www.figma.com/design/Dh9YfmsPqm5AoROSBUUwT7/UI-UX-%EC%88%98%EC%97%85?node-id=0-1

## 화면

### 웹 — 기관 콘솔

| 전략 블록 빌더 | 펀드 현황 |
| --- | --- |
| ![전략 블록 빌더](docs/screenshots/web-builder.png) | ![펀드 현황](docs/screenshots/web-dashboard.png) |

| 리스크·통제센터 | 섀도 운용센터 |
| --- | --- |
| ![리스크·통제센터](docs/screenshots/web-control.png) | ![섀도 운용센터](docs/screenshots/web-shadow.png) |

### 앱 — `/mobile` 설치형 웹앱

| 홈 | 운영 | 주문 |
| --- | --- | --- |
| <img src="docs/screenshots/app-home.png" width="240" alt="앱 홈"> | <img src="docs/screenshots/app-operate.png" width="240" alt="앱 운영"> | <img src="docs/screenshots/app-orders.png" width="240" alt="앱 주문"> |

## 할 수 있는 것

**웹** (`/`)

- 전략 블록 빌더 — 가격·RSI·시간 조건, 매수·매도·리밸런싱, 알림, 손절·익절 블록을 조립하고 블록마다 수치를 바로 고칩니다. 범위를 벗어난 값이 남아 있으면 저장과 백테스트가 막힙니다.
- AI 전략 코파일럿 — 한국어로 말하면 블록 초안을 만들어 줍니다. 초안만 만들 뿐 주문·승인 권한은 없습니다.
- 리스크·통제센터 — 전략 버전, 작성자와 승인자 분리, 위험 한도, 대사 예외, 감사 기록을 봅니다.
- 섀도 운용센터 — 업비트 공개 시세로 백테스트 → 신호 → 위험판정 → 내부 모의 체결까지 돌립니다. 거래소 주문 API는 부르지 않습니다.
- 주문·체결, 리서치 랩(백테스트·실패 분석), 전략 보관함, 전략 마켓, 알림, 설정, 플랜, 고객지원
- 가입 — 약관 동의 → 회원가입 → 본인 인증 → 투자 위험 고지, 비밀번호 재설정 안내(데모에서는 메일을 보내지 않습니다)

**앱** (`/mobile`)

- 홈, 운영(전략 일시정지·긴급중단), 주문, 알림, 설정 다섯 탭
- 스플래시 → 로그인 → 웹과 같은 순서의 가입
- 데이터를 못 받아 오면 오래된 상태와 버튼을 숨깁니다.
- 네이티브 iOS·Android 앱이 아니라 홈 화면에 설치하는 웹앱(PWA)입니다.

웹과 앱은 같은 서버(`app/api`)와 같은 아이콘·약관 문서(`app/shared`)를 씁니다.

## 폴더 구조

```text
app/
  page.tsx            웹: 상태와 화면 전환만 (주소 #/화면 과 맞춤)
  web/                웹 화면, 화면마다 파일 하나
    landing · auth · api-setup · legal        공개 화면, 로그인·가입, 거래소 연결, 약관 창
    dashboard · control-center · shadow-center · operations
    builder · block-editors · copilot         전략 블록 빌더와 블록별 편집기, AI 코파일럿
    marketplace · research · notifications · transactions · account
    shell · ui                                상단·왼쪽 메뉴, 공용 부품
    strategy-blocks · data · types            블록 종류·기본값·검증, 예시 데이터, 화면 목록
  mobile/             앱: page(다섯 탭) · onboarding(가입) · legal-sheet(약관 시트)
  shared/             웹·앱 공용: icons · count-up · legal(약관 문서)
  api/                서버 API: control-plane · operations · shadow · runtime · marketplace · strategy-copilot · integrations · session
  globals.css · institutional.css             웹 스타일 (앱은 mobile/*.module.css)
lib/                  서버 로직: strategy(스키마·검증·평가) · runtime(작업 큐·실행기·대사) · security · exchange · market-data · payment
db/ · drizzle/        D1 스키마와 마이그레이션
worker/               Cloudflare Worker 진입점(매분 스케줄러)
tests/                단위·화면 흐름·버튼 계약 시험
docs/                 설계 문서와 README 화면 캡처
scripts/ · build/     설치·빌드·검증 스크립트
```

## 실행

Node.js `>=22.13.0`이 필요합니다.

```bash
npm ci
cp .dev.vars.example .dev.vars   # 로컬에서 데모 계정으로 API를 열어 줍니다
npm run dev                      # Windows PowerShell에서는 npx vite
```

처음 한 번은 로컬 DB에 표를 만들어야 운영·통제 화면에 데이터가 나옵니다. 개발 서버를 한 번 띄웠다 끈 뒤 실행하세요.

```bash
npm run db:local
```

로컬 로그인 화면에서 아무 소셜 버튼이나 누르면 데모 콘솔로 들어갑니다.

## 검사

```bash
npm run lint
npm run test:ui        # 단위 + 화면 흐름
npm run test:buttons   # 모든 버튼에 동작이 있는지, 레이아웃 계약
npm run build
```

## 기술

React 19 · TypeScript · Vinext/Vite · Cloudflare Workers · D1 + Drizzle ORM · Vitest · Testing Library · PWA

## 문서

| 문서 | 내용 |
| --- | --- |
| [DESIGN.md](./DESIGN.md) | 색·모서리·아이콘·반응형 기준 |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | 지금 지키는 안전 규칙, AI 코파일럿 경계, 기관용 목표 구조 |
| [docs/ROADMAP.md](./docs/ROADMAP.md) | 현재 한계와 단계별 계획 |
| [docs/MARKETPLACE.md](./docs/MARKETPLACE.md) | 전략 마켓 사용권과 성과보수 계산 |
| [docs/INTEGRATION_SETUP.md](./docs/INTEGRATION_SETUP.md) | 운영 인증, Secret Broker, 거래소 읽기 전용 연결 |
| [docs/SECURITY_TESTING.md](./docs/SECURITY_TESTING.md) | 보안 검증 범위 |
| [docs/ENGINEERING_SOURCES.md](./docs/ENGINEERING_SOURCES.md) | 참고한 저장소와 공식 자료 |

## 개발 흐름

- `jeonghun` 브랜치에서 작업하고, 빌드·실행으로 에러가 없는지 확인한 뒤 `main`에 머지합니다.
- `main`은 항상 실행 가능한 상태로 유지합니다.
