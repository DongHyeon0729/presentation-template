# 발표 템플릿 (reveal.js)

발표 슬라이드와 대본 PDF를 함께 만드는 틀입니다. 슬라이드마다 대본을 적으면 읽는 시간을 계산해 대본 PDF에 표시합니다.

미리 보기: [slides.pdf](slides.pdf) (슬라이드), [script.pdf](script.pdf) (대본)

## 시작하기

1. 오른쪽 위 **Use this template** 버튼으로 내 저장소를 만듭니다.
2. Node.js를 설치하고 저장소 폴더에서 `npm install`을 실행합니다.
3. `index.html`의 제목, 행사 이름, 이름, 이메일을 바꿉니다.

## 명령

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 브라우저에서 슬라이드를 열고, 고칠 때마다 바로 반영 |
| `npm run pdf` | `slides.pdf`와 `script.pdf` 생성 (Google Chrome 필요) |
| `npm run build` | 서버 없이 열리는 `dist/index.html` 한 파일 생성 |

## 구조

| 경로 | 내용 |
| --- | --- |
| `index.html` | 슬라이드와 대본(`<aside class="notes">`) |
| `config.js` | 목차 슬라이드, 절 디바이더 켜기/끄기 |
| `style.css` | 색, 글꼴, 레이아웃 |
| `main.js` | 목차, 절 표시, 대본 시간 계산 |
| `script-time.js` | 대본 읽는 시간 계산 규칙 |
| `pdf.js` | PDF 저장 스크립트 |
