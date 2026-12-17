# 바람상점

## 소개

바람상점은 상품 목록, 검색, 장바구니를 연습하는 교육용 쇼핑몰입니다. 실제 결제 기능은 없고 개인정보를 저장하지 않습니다.

## 파일 역할

| 파일 | 역할 |
|---|---|
| `.env.example` | 환경 변수 이름을 적어 둔 예시 파일입니다. |
| `.github/copilot-instructions.md` | Copilot이 이 프로젝트를 도울 때 따를 작업 규칙입니다. |
| `.github/workflows/ci.yml` | push와 pull request에서 테스트하고, `main`에 push해 테스트가 통과하면 GitHub Pages에 배포합니다. |
| `.github/workflows/deploy.yml` | `main`에 push할 때 GitHub Pages에 배포합니다. |
| `.gitignore` | `node_modules/`와 `.env`가 Git에 올라가지 않게 합니다. |
| `app.js` | 상품 목록, 검색, 장바구니 화면을 동작시킵니다. |
| `cart.js` | 장바구니 수량을 확인하고 상품과 합계를 계산합니다. |
| `docs/비밀값_점검표.md` | 저장소의 비밀값 점검 내용을 기록합니다. |
| `docs/장애보고서_v2.md` | v2 수량 입력 장애와 조치 내용을 기록합니다. |
| `images/eco-bag.png` | 에코백 상품 이미지입니다. |
| `images/mug.png` | 머그컵 상품 이미지입니다. |
| `images/notebook.png` | 노트 상품 이미지입니다. |
| `index.html` | 쇼핑몰 페이지의 기본 구조입니다. |
| `package.json` | `npm start`와 `npm test` 명령을 정합니다. |
| `products.json` | 상품 이름, 가격, 이미지 경로를 담습니다. |
| `search.js` | 상품명 검색을 처리합니다. |
| `storage.js` | 장바구니를 브라우저에 저장하고 다시 불러옵니다. |
| `style.css` | 쇼핑몰 화면의 모양을 정합니다. |
| `tests/cart.test.mjs` | 장바구니와 가격 계산을 테스트합니다. |
| `tests/search.test.mjs` | 상품 검색을 테스트합니다. |
| `tests/storage.test.mjs` | 장바구니 저장과 불러오기를 테스트합니다. |
| `README.md` | 프로젝트 안내 문서입니다. |

## 준비

- Windows
- VS Code
- Node.js 22 이상
- Git

## 실행

VS Code Copilot에게 다음과 같이 요청합니다.

> 이 쇼핑몰을 내 컴퓨터에서 볼 수 있게 띄워 줘

또는 VS Code 터미널에서 `npm start`를 실행하고, 터미널에 표시된 로컬 서버 주소를 브라우저에서 엽니다. `index.html`을 더블클릭해서 열지 마세요.

## 테스트

터미널에서 다음 명령을 실행합니다.

```powershell
npm test
```

PowerShell에서 `npm test`가 실행 정책 때문에 막히면 다음 명령을 사용합니다.

```powershell
npm.cmd test
```

현재 테스트는 모두 20개입니다.

## 배포

GitHub Actions가 GitHub Pages 배포에 사용됩니다. 저장소에는 배포 설정이 있는 워크플로 파일이 두 개 있습니다.

- `.github/workflows/ci.yml`: `on: [push, pull_request]`로 실행합니다. Node.js 값은 `'22'`이고 `npm test`를 실행합니다. 배포는 테스트가 성공한 뒤 `github.event_name == 'push' && github.ref == 'refs/heads/main'`일 때 진행하며, 업로드 경로는 `.`입니다. 사용 액션은 `actions/checkout@v6`, `actions/setup-node@v6`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v4`, `actions/deploy-pages@v4`입니다.
- `.github/workflows/deploy.yml`: `branches: ["main"]`으로 `main`에 push할 때 실행합니다. 업로드 경로는 `"."`입니다. 사용 액션은 `actions/checkout@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`입니다.

배포 주소: [https://kimminseo-web.github.io/shop/](https://kimminseo-web.github.io/shop/)

## 장애 사례

[v2 수량 입력 장애 보고서](docs/장애보고서_v2.md)

## 한계

실제 결제, 회원 기능, 주문 접수 기능은 없습니다. 브라우저에 표시되는 합계는 보여 주기용입니다. 실제 서비스에서는 서버에서 가격과 합계를 다시 계산해야 합니다.
