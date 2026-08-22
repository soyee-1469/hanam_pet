#!/usr/bin/env node
/** public/legal/*.json → 같은 이름.html (문서 4개만) */
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const legalDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public/legal')
const SKIP = new Set(['design.json', 'index.json'])

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

/** 괄호 밖 쉼표·가운데점·및·슬래시에서 끊는다. 목적·항목을 두 줄로 나눈다. */
function listBreaks(text) {
  const points = []
  let depth = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '(' || ch === '（') depth += 1
    else if ((ch === ')' || ch === '）') && depth > 0) depth -= 1
    if (depth > 0) continue
    if (ch === ',' && text[i + 1] === ' ') points.push({ at: i + 1, skip: 1 })
    else if (ch === '·') points.push({ at: i, skip: 1 })
    else if (text.startsWith(' 및 ', i)) points.push({ at: i + 2, skip: 1 })
    else if (text.startsWith(' / ', i)) points.push({ at: i, skip: 3 })
  }
  return points
}

function wrapCellHtml(text) {
  const value = String(text)
  const points = listBreaks(value)
  if (points.length === 0) return escapeHtml(value)
  if (points.length === 1) {
    const ratio = points[0].at / value.length
    const minLen = value.includes(' 및 ') || value.includes('·') ? 10 : 22
    if (value.length < minLen || ratio < 0.25 || ratio > 0.75) return escapeHtml(value)
  }

  const mid = value.length / 2
  let best = points[0]
  for (const point of points) {
    if (Math.abs(point.at - mid) < Math.abs(best.at - mid)) best = point
  }
  const first = value.slice(0, best.at).trimEnd()
  const second = value.slice(best.at + best.skip).trimStart()
  if (!first || !second) return escapeHtml(value)
  return `${escapeHtml(first)}<span class="m-br"></span> ${escapeHtml(second)}`
}

function colPercents(headers, colCount) {
  const first = headers[0] ?? ''
  if (colCount === 3 && (first === '구분' || first === '항목')) {
    if ((headers[1] ?? '').includes('항목')) return ['22%', '46%', '32%']
    return ['26%', '37%', '37%']
  }
  if (colCount === 2 && first === '목적') return ['38%', '62%']
  return Array.from({ length: colCount }, () => `${(100 / colCount).toFixed(4)}%`)
}

function renderTable(block) {
  const headers = block.headers ?? []
  const colCount = Math.max(
    headers.length,
    ...(block.rows ?? []).map((row) => row.length),
    1,
  )
  const widths = colPercents(headers, colCount)
  const wideClass =
    colCount >= 5 ? ' class="cols-wide cols-5"' : colCount >= 3 ? ' class="cols-wide"' : ''
  const colgroup = `      <colgroup>\n${widths.map((width) => `        <col style="width:${width}" />`).join('\n')}\n      </colgroup>`
  const head = `      <thead>\n        <tr>\n${(block.headers ?? []).map((cell) => `          <th>${wrapCellHtml(cell)}</th>`).join('\n')}\n        </tr>\n      </thead>`
  const body = `      <tbody>\n${(block.rows ?? [])
    .map(
      (row) =>
        `        <tr>\n${row.map((cell) => `          <td>${wrapCellHtml(cell)}</td>`).join('\n')}\n        </tr>`,
    )
    .join('\n')}\n      </tbody>`
  return `<div class="table-shell">\n    <table${wideClass}>\n${colgroup}\n${head}\n${body}\n    </table>\n  </div>`
}

function renderBlocks(blocks) {
  return (blocks ?? [])
    .map((block) => {
      if (block.type === 'title') return `<h1>${escapeHtml(block.text)}</h1>`
      if (block.type === 'heading') return `<h2>${escapeHtml(block.text)}</h2>`
      if (block.type === 'paragraph') return `<p>${escapeHtml(block.text)}</p>`
      if (block.type === 'list') {
        return (block.items ?? [])
          .map((item) => `<p class="bullet">· ${escapeHtml(item)}</p>`)
          .join('\n')
      }
      if (block.type === 'table') return renderTable(block)
      return ''
    })
    .join('\n')
}

function page(doc) {
  const footer = [
    doc.meta?.공고일자 ? `공고일자: ${doc.meta.공고일자}` : '',
    doc.meta?.시행일자 ? `시행일자: ${doc.meta.시행일자}` : '',
    doc.meta?.버전 ? `버전: ${doc.meta.버전}` : '',
  ]
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('\n      ')

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(doc.title)}</title>
  <style>
    :root {
      --cocoa: #7A5B45;
      --secondary: #8E6F5C;
      --bg: #F8F4EF;
      --surface: #FFFFFF;
      --cream: #F6EFE5;
      --line: #D9C7BA;
      --sand: #E9DCCF;
    }
    * { box-sizing: border-box; }
    html, body { max-width: 100%; overflow-x: hidden; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--cocoa);
      font-family: "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif;
      letter-spacing: -0.2px;
      font-size: 15px;
      line-height: 1.65;
    }
    .wrap { max-width: 1280px; width: 100%; margin: 0 auto; padding: 28px 24px 64px; }
    h1 { font-size: 24px; margin: 0 0 16px; }
    h2 { font-size: 16px; margin: 22px 0 10px; }
    p { margin: 0 0 9px; color: var(--secondary); }
    p.bullet { margin: 0 0 6px 2px; }
    .m-br { display: none; }
    .table-shell {
      margin: 10px 0 16px;
      width: 100%;
      max-width: 100%;
      border-radius: 16px;
      overflow-x: auto;
      overflow-y: hidden;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior-x: contain;
      border: 1.5px solid var(--line);
      background: var(--surface);
    }
    table { width: max-content; min-width: 100%; border-collapse: collapse; table-layout: auto; font-size: 13px; }
    th, td {
      border: 0;
      border-bottom: 1px solid var(--sand);
      border-right: 1px solid var(--sand);
      padding: 11px 14px;
      text-align: center;
      vertical-align: middle;
      white-space: nowrap;
    }
    th:last-child, td:last-child { border-right: 0; }
    th { background: #7A5B45; color: #fff; font-weight: 800; }
    td { color: var(--secondary); background: var(--surface); }
    td:first-child { color: var(--cocoa); font-weight: 800; background: var(--cream); }
    tbody tr:nth-child(even) td { background: #FBF7F2; }
    tbody tr:nth-child(even) td:first-child { background: #F3E8DC; }
    tbody tr:last-child td { border-bottom: 0; }
    footer.meta { margin-top: 24px; color: var(--secondary); font-size: 13px; }
    footer.meta p { margin: 0 0 4px; }
    @media (max-width: 1023px) {
      .wrap { max-width: 960px; padding: 28px 20px 64px; }
      table { width: 100%; table-layout: fixed; }
      th, td {
        white-space: normal;
        overflow-wrap: break-word;
        word-break: keep-all;
      }
    }
    @media (max-width: 767px) {
      .wrap { padding: 24px 16px 64px; }
      .m-br { display: block; }
      th, td { padding: 8px 8px; line-height: 1.4; }
      table.cols-wide { min-width: 720px; table-layout: fixed; }
      table.cols-wide.cols-5 { min-width: 880px; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    ${renderBlocks(doc.blocks)}
    <footer class="meta">
      ${footer}
    </footer>
  </div>
</body>
</html>
`
}

for (const dir of ['ui', 'doc']) {
  rmSync(join(legalDir, dir), { recursive: true, force: true })
}
rmSync(join(legalDir, 'index.html'), { force: true })
rmSync(join(legalDir, 'index.json'), { force: true })

for (const file of readdirSync(legalDir).sort()) {
  if (!file.endsWith('.json') || SKIP.has(file)) continue
  const doc = JSON.parse(readFileSync(join(legalDir, file), 'utf8'))
  writeFileSync(join(legalDir, `${doc.id}.html`), page(doc))
  console.log(`wrote ${doc.id}.html`)
}
