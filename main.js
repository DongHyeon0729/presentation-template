import './style.css'
import Reveal from 'reveal.js'
import Highlight from 'reveal.js/plugin/highlight'
import Notes from 'reveal.js/plugin/notes'
import renderMathInElement from 'katex/contrib/auto-render'
import { seconds } from './script-time.js'
import config from './config.js'

// <section data-section="절 제목">부터 다음 data-section 전까지가 한 절이고, 제목 슬라이드와 .backup 슬라이드는 절에 속하지 않음
const starts = [...document.querySelectorAll('.slides > section[data-section]')]
const titles = starts.map(s => s.dataset.section)

// config.js 설정에 따라 목차 슬라이드와 디바이더 추가. 절 목록은 절마다 한 열이고, 디바이더는 자기 절을 current로 표시. 디바이더는 자기 절에 속하도록 같은 data-section 지정
const list = current => `<ol>${titles.map(t => `<li${t === current ? ' class="current"' : ''}>${t}</li>`).join('')}</ol>`
const script = (gist, text) => `<aside class="notes"><p class="gist">${gist}</p><p>${text}</p></aside>`
if (config.toc)
  document.querySelector('.slides > section').insertAdjacentHTML('afterend', `<section class="toc">${list()}${script('목차', '발표 순서는 다음과 같습니다.')}</section>`)
if (config.divider)
  starts.forEach((s, i) => s.insertAdjacentHTML('beforebegin', `<section class="divider" data-section="${titles[i]}">${list(titles[i])}${script(`${titles[i]} 절 시작`, `${i ? '다음으로' : '먼저'} ${titles[i]} 절을 보겠습니다.`)}</section>`))

// 디바이더를 끈 경우 절 슬라이드 위쪽에 현재 절을 current로 표시한 절 목록을 추가하고, 스크립트마다 읽는 시간과 절 수집. 수식 기호의 음절을 세기 위해 수식 렌더링 전에 계산
// 스크립트 첫 단락 p.gist는 발표자가 읽지 않는 핵심 요약이므로 읽는 시간에서 제외
let current
const scripts = []
for (const s of document.querySelectorAll('.slides > section')) {
  current = s.dataset.section ?? current
  const section = s.matches('.backup') || s.querySelector('h1') ? undefined : current
  if (section && !config.divider)
    s.insertAdjacentHTML('afterbegin', `<nav>${titles.map(t => `<span${t === section ? ' class="current"' : ''}>${t}</span>`).join('')}</nav>`)
  const notes = s.querySelector('aside.notes')
  if (notes) {
    const gist = notes.querySelector('.gist')?.textContent ?? ''
    scripts.push({ notes, section, sec: seconds(notes.textContent.replace(gist, '')) })
    // 핵심 요약 다음 첫 문단은 처음 상태에, 나머지 문단은 클릭 단계에 하나씩 대응하므로 나머지 문단 앞에 클릭 순서 표시
    notes.querySelectorAll('p:not(.gist)').forEach((p, i) => i && p.insertAdjacentHTML('afterbegin', `<b>[클릭 ${i}]</b> `))
    // 한 줄에 한 문장씩 표시
    for (const p of notes.querySelectorAll('p'))
      p.innerHTML = p.innerHTML.replace(/([.?!]) +/g, '$1<br>')
  }
}

// 스크립트 첫 줄에 읽는 시간 (N초) 표시. 첫 스크립트인 제목 슬라이드에는 총 시간을, 절이 바뀐 슬라이드에는 그 앞까지의 경과 시간을 함께 표시
const clock = t => `${Math.floor(t / 60)}분 ${t % 60}초`
const total = scripts.reduce((t, x) => t + x.sec, 0)
let elapsed = 0
scripts.forEach(({ notes, section, sec }, i) => {
  const prev = scripts[i - 1]?.section
  const extra = i === 0 ? ` / 총 ${clock(total)}` : prev && section !== prev ? ` / 경과 ${clock(elapsed)}` : ''
  notes.insertAdjacentHTML('afterbegin', `<p>(${sec}초${extra})</p>`)
  elapsed += sec
})

// 발표자 창은 KaTeX CSS를 불러오지 않으므로 스크립트의 수식은 브라우저가 직접 표시하는 MathML로 렌더링
const delimiters = [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }]
renderMathInElement(document.querySelector('.slides'), { delimiters, ignoredClasses: ['notes'] })
for (const notes of document.querySelectorAll('aside.notes'))
  renderMathInElement(notes, { delimiters, output: 'mathml' })

Reveal.initialize({
  // 16:9. 글자와 여백 크기는 이 크기 기준
  width: 960,
  height: 540,
  margin: 0,
  // 내용을 가운데에 표시하는 레이아웃을 style.css에서 지정
  center: false,
  display: 'flex',
  controls: false,
  progress: false,
  transition: 'none',
  slideNumber: 'c/t',
  // 새로고침해도 보던 슬라이드 유지
  hash: true,
  pdfMaxPagesPerSlide: 1,
  // PDF에는 클릭 단계마다 페이지를 나누지 않고 모든 단계가 선명한 마지막 상태만 표시
  pdfSeparateFragments: false,
  plugins: [Highlight, Notes],
})

// reveal.js는 PDF에 현재 페이지 번호만 표시하므로 전체 페이지 수를 붙여 화면과 같은 "현재 / 전체"로 표시
Reveal.on('pdf-ready', () => {
  const numbers = document.querySelectorAll('.slide-number-pdf')
  for (const n of numbers)
    n.textContent += ` / ${numbers.length}`
})
