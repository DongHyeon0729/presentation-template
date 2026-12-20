// slides.pdf와 script.pdf 생성. 설치된 Google Chrome으로 reveal.js 인쇄 보기(?print-pdf)를 PDF로 저장
import { createServer } from 'vite'
import { chromium } from 'playwright-core'

// 스크립트 PDF는 A4 세로 페이지마다 슬라이드를 본문 너비 180mm(680px)에서 테두리 여백을 뺀 676px로 축소하고 아래에 스크립트를 표시. 길면 다음 페이지로 이어짐.
// reveal.js 인쇄 CSS가 base 레이어에서 !important로 지정한 위치와 크기를 덮어쓰기 위해 같은 레이어에 작성
const scriptCss = ([w, h]) => `
@page { size: A4; margin: 15mm; }
@layer base {
  html.reveal-print body { width: auto !important; height: auto !important; }
  html.reveal-print .reveal .slides .pdf-page { height: auto !important; padding: 2px; overflow: visible; }
  html.reveal-print .reveal .slides .pdf-page > section {
    position: relative !important; height: ${h}px !important; zoom: ${676 / w}; outline: 2px solid var(--color-line);
  }
  html.reveal-print .reveal .speaker-notes-pdf {
    position: static !important; width: auto !important; margin-top: 8mm; padding: 0; border: 0; background: none;
    font: 11pt/1.8 var(--font-sans); color: var(--color-ink);
  }
  .reveal .speaker-notes-pdf::before { content: none; }
  .reveal .speaker-notes-pdf p + p { margin-top: 0.6em; }
  .reveal .speaker-notes-pdf .gist { color: var(--color-muted); }
}`

const server = await createServer({ logLevel: 'warn' })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  for (const [query, path] of [['?print-pdf', 'slides.pdf'], ['?print-pdf&showNotes=true', 'script.pdf']]) {
    await page.goto(server.resolvedUrls.local[0] + query)
    await page.waitForSelector('.pdf-page')
    if (query.includes('showNotes')) {
      await page.addStyleTag({ content: scriptCss(await page.$eval('.pdf-page', p => [p.offsetWidth, p.offsetHeight])) })
      // 페이지 번호는 슬라이드와 스크립트를 함께 감싸는 pdf-page의 아래에 붙으므로, 슬라이드 축소본 안 오른쪽 아래에 표시하기 위해 section으로 이동
      await page.$$eval('.pdf-page', ps => ps.forEach(p => p.querySelector('section').append(p.querySelector('.slide-number-pdf'))))
    }
    await page.evaluate(() => document.fonts.ready)
    await page.pdf({ path, printBackground: true, preferCSSPageSize: true })
    console.log(path)
  }
  // 제목 슬라이드 스크립트 첫 줄의 총 시간
  console.log(await page.$eval('aside.notes p', p => p.textContent))
}
finally {
  await browser.close()
  await server.close()
}
