// 스크립트를 읽는 시간(초). 수식을 포함한 발음 음절 수를 RATE로 나눈 값. write-slidev 스킬의 script_time.py와 같은 계산. 확인: node script-time.js
const RATE = 4.1 // ponytail: 초당 음절 수 고정, 1029 학회 리허설 실측값. 리허설 시간과 다르면 이 값을 조정

// 영문자, LaTeX 명령, 기호를 읽는 음절 수. 예: H는 에이치 3음절, \varphi는 파이 2음절. 표에 없는 명령은 서식 명령으로 보고 0음절로 센다
const LETTER = Object.fromEntries([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c, i) => [c, [2, 1, 1, 1, 1, 2, 1, 3, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 3, 2, 2, 2][i]]))
const CMD = {
  alpha: 2, beta: 2, gamma: 2, delta: 2, lambda: 2, mu: 1, pi: 1, sigma: 2, phi: 2, varphi: 2,
  omega: 3, kappa: 2, partial: 2, perp: 2, prime: 2, le: 2, leq: 2, ge: 2, geq: 2, ne: 2,
  neq: 2, in: 1, subseteq: 2, cong: 2, times: 2, ldots: 2, cdots: 2, max: 2, min: 2, dim: 2,
  ker: 2, deg: 2, log: 2, Pr: 2, sum: 2, binom: 2, frac: 1, tfrac: 1, sqrt: 2, lfloor: 1,
  lceil: 1, mid: 1, to: 1, mapsto: 1, wedge: 2, otimes: 2, oplus: 2, cap: 2, cup: 2,
}
const SYM = { '=': 2, '<': 2, '>': 2, '+': 2, '-': 3, '/': 1, '\'': 2, '*': 2 }
const WORD = { PALOMA: 3, KEM: 1, McEliece: 4 }

// 한자어 수사로 읽는 음절 수. 예: 2026은 이천이십육 5음절, 2.372는 이 점 삼칠이 5음절, 다섯 자리 이상은 숫자를 하나씩 읽는다
function number(s) {
  const [whole, frac = ''] = s.split('.')
  const n = whole.length > 4
    ? whole.length
    : [...whole].reverse().map(Number).reduce((n, d, p) => n + (d ? (d > 1 || p === 0) + (p > 0) : 0), 0) || 1
  return n + (frac ? 1 + frac.length : 0)
}

// 영단어를 읽는 음절 수. 약어는 글자마다 읽고, 나머지는 모음 묶음 수의 1.3배로 센다
function word(w) {
  if (Object.hasOwn(WORD, w))
    return WORD[w]
  const lower = w === w.toLowerCase()
  const title = w === w[0].toUpperCase() + w.slice(1).toLowerCase()
  if (w === w.toUpperCase() || !(lower || title))
    return [...w].reduce((n, c) => n + LETTER[c.toUpperCase()], 0)
  return Math.max(1, Math.round(1.3 * (w.toLowerCase().match(/[aeiouy]+/g)?.length ?? 0)))
}

function math(m) {
  const named = /\\(?:mathrm|operatorname|text)\{([A-Za-z]{2,})\}/g
  let n = [...m.matchAll(named)].reduce((n, [, w]) => n + word(w), 0)
  for (const t of m.replace(named, '').match(/\\[A-Za-z]+|\\.|\d+(?:\.\d+)?|./g) ?? []) {
    if (t[0] === '\\')
      n += Object.hasOwn(CMD, t.slice(1)) ? CMD[t.slice(1)] : 0
    else if (/\d/.test(t[0]))
      n += number(t)
    else if (/[A-Za-z]/.test(t))
      n += LETTER[t.toUpperCase()]
    else
      n += SYM[t] ?? 0
  }
  return n
}

function syllables(text) {
  return text.split(/\$([^$]+)\$/).reduce((n, p, i) => {
    if (i % 2)
      return n + math(p)
    const words = p.match(/[A-Za-z]+|\d+(?:\.\d+)?/g) ?? []
    return n + (p.match(/[가-힣]/g)?.length ?? 0) + words.reduce((n, t) => n + (/\d/.test(t[0]) ? number(t) : word(t)), 0)
  }, 0)
}

export const seconds = text => Math.round(syllables(text) / RATE)

console.assert(number('2026') === 5 && number('2.372') === 5 && number('348864') === 6 && number('0') === 1, 'number')
console.assert(word('KpqC') === 5 && word('Classic') === 3 && math('\\mathbf{H}_b') === 4, 'word, math')
