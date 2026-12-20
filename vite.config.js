import { readFileSync } from 'node:fs'
import { dirname, extname, resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// 원본 파일의 L4,L8-L14 행으로 코드 블록 생성. steps는 클릭 단계별 강조 행. 예: 1|3-4
function code(path, ranges, steps) {
  const src = readFileSync(path, 'utf8').split('\n')
  const lines = ranges.split(',').flatMap((r) => {
    const [a, b = a] = r.slice(1).split('-L').map(Number)
    return src.slice(a - 1, b)
  })
  const indent = Math.min(...lines.filter(l => l.trim()).map(l => l.search(/\S/)))
  const attr = steps ? ` data-line-numbers="${steps}"` : ''
  return `<pre><code class="language-${extname(path).slice(1)}"${attr}>${escape(lines.map(l => l.slice(indent)).join('\n'))}</code></pre>`
}

export default {
  plugins: [
    tailwindcss(),
    // 빌드 결과를 dist/index.html 1개로 인라인. 다른 PC에서 서버 없이 열기 위함
    viteSingleFile(),
    {
      // index.html에서 <<< 경로#L4,L8-L14 {1|3} 줄을 코드 블록으로 변환. 경로는 index.html 기준
      name: 'include',
      transformIndexHtml: {
        order: 'pre',
        handler: (html, { filename }) => html.replace(
          /^[ \t]*<<<[ \t]*(\S+?)#(\S+)(?:[ \t]+\{([^}]*)\})?[ \t]*$/gm,
          (_, path, ranges, steps) => code(resolve(dirname(filename), path), ranges, steps),
        ),
      },
    },
  ],
}
