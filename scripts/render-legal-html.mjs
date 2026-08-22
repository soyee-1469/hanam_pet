#!/usr/bin/env node
/**
 * Same JSON body → two layouts:
 *   ui/  app-like reading
 *   doc/ Word-like tables
 * No extra legal wording.
 */
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const legalDir = join(root, 'public/legal')

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function metaLines(doc) {
  return [
    doc.meta?.공고일자 ? `공고일자: ${doc.meta.공고일자}` : '',
    doc.meta?.시행일자 ? `시행일자: ${doc.meta.시행일자}` : '',
    doc.meta?.버전 ? `버전: ${doc.meta.버전}` : '',
  ].filter(Boolean)
}

function renderTableDoc(block) {
  const colCount = Math.max(
    (block.headers ?? []).length,
    ...(block.rows ?? []).map((row) => row.length),
    1,
  )
  const colW = `${(100 / colCount).toFixed(4)}%`
  const colgroup = `<colgroup>${Array.from({ length: colCount }, () => `<col style="width:${colW}" />`).join('')}</colgroup>`
  const head = `<tr>${(block.headers ?? [])
    .map((cell) => `<th>${escapeHtml(cell)}</th>`)
    .join('')}</tr>`
  const body = (block.rows ?? [])
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`,
    )
    .join('\n')
  return `<div class="table-shell"><table class="doc-table">${colgroup}<thead>${head}</thead><tbody>${body}</tbody></table></div>`
}

function renderTableUi(block) {
  const headers = block.headers ?? []
  const cards = (block.rows ?? [])
    .map((row) => {
      const fields = row
        .map((cell, i) => {
          const label = headers[i] || ''
          return `<div class="field"><span class="k">${escapeHtml(label)}</span><span class="v">${escapeHtml(cell)}</span></div>`
        })
        .join('')
      return `<article class="row-card">${fields}</article>`
    })
    .join('\n')
  const table = renderTableDoc(block).replace('class="doc-table"', 'class="ui-table"')
  return `<div class="table-ui">${table}<div class="row-cards">${cards}</div></div>`
}

function renderBlocks(blocks, variant) {
  return (blocks ?? [])
    .map((block) => {
      if (block.type === 'title') return `<h1>${escapeHtml(block.text)}</h1>`
      if (block.type === 'heading') return `<h2>${escapeHtml(block.text)}</h2>`
      if (block.type === 'paragraph') return `<p>${escapeHtml(block.text)}</p>`
      if (block.type === 'list') {
        if (variant === 'doc') {
          return (block.items ?? [])
            .map((item) => `<p class="bullet">· ${escapeHtml(item)}</p>`)
            .join('\n')
        }
        const items = (block.items ?? [])
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join('\n')
        return `<ul>${items}</ul>`
      }
      if (block.type === 'table') {
        return variant === 'doc' ? renderTableDoc(block) : renderTableUi(block)
      }
      return ''
    })
    .join('\n')
}

function wrapUiSections(html) {
  return html.replace(
    /<h2>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2>|<(?:footer|$))/g,
    '<section class="article"><h2>$1</h2><div class="article-body">$2</div></section>',
  )
}

const UI_CSS = `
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
    body {
      margin: 0;
      background: var(--bg);
      color: var(--cocoa);
      font-family: "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif;
      letter-spacing: -0.2px;
      line-height: 1.7;
    }
    .wrap { max-width: 760px; margin: 0 auto; padding: 28px 16px 80px; }
    h1 { font-size: 26px; margin: 0 0 16px; }
    .lead, h1 + p { font-size: 15px; color: var(--secondary); }
    .article {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 18px 16px 8px;
      margin: 14px 0;
    }
    h2 { font-size: 16px; margin: 0 0 10px; }
    p { margin: 0 0 10px; font-size: 15px; color: var(--secondary); }
    ul { margin: 0 0 12px; padding-left: 1.15em; color: var(--secondary); font-size: 15px; }
    li { margin: 0 0 7px; }
    .table-shell { display: none; }
    .row-cards { display: grid; gap: 10px; margin: 8px 0 14px; }
    .row-card {
      background: var(--cream);
      border-radius: 14px;
      padding: 12px 14px;
    }
    .field { display: grid; gap: 2px; margin: 0 0 8px; }
    .field:last-child { margin-bottom: 0; }
    .k { font-size: 12px; font-weight: 800; color: var(--cocoa); }
    .v { font-size: 14px; color: var(--secondary); }
    footer.meta { margin-top: 22px; color: var(--secondary); font-size: 13px; }
    footer.meta p { margin: 0 0 4px; }
    @media (min-width: 880px) {
      .table-shell {
        display: block;
        margin: 8px 0 14px;
        border-radius: 16px;
        overflow: hidden;
        border: 1.5px solid var(--line);
        background: var(--surface);
      }
      .ui-table { width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 13px; }
      .ui-table th, .ui-table td {
        border: 0; border-bottom: 1px solid var(--sand); padding: 12px 10px;
        text-align: center; vertical-align: middle;
        white-space: normal; overflow: visible; overflow-wrap: anywhere; word-break: break-word;
      }
      .ui-table th { background: #7A5B45; color: #fff; font-weight: 800; }
      .ui-table td { color: var(--secondary); }
      .ui-table td:first-child { color: var(--cocoa); font-weight: 800; background: var(--cream); }
      .ui-table tbody tr:nth-child(even) td { background: #FBF7F2; }
      .ui-table tbody tr:nth-child(even) td:first-child { background: #F3E8DC; }
      .ui-table tbody tr:last-child td { border-bottom: 0; }
      .row-cards { display: none; }
    }
    @media print { body { background: #fff; } }
`

const DOC_CSS = `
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
    body {
      margin: 0;
      background: var(--bg);
      color: var(--cocoa);
      font-family: "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif;
      letter-spacing: -0.2px;
      font-size: 15px;
      line-height: 1.65;
    }
    .wrap { max-width: 860px; margin: 0 auto; padding: 28px 16px 64px; }
    h1 { font-size: 24px; margin: 0 0 16px; }
    h2 { font-size: 16px; margin: 22px 0 10px; }
    p { margin: 0 0 9px; color: var(--secondary); }
    p.bullet { margin: 0 0 6px 2px; }
    .table-shell {
      margin: 10px 0 16px;
      border-radius: 16px;
      overflow: hidden;
      border: 1.5px solid var(--line);
      background: var(--surface);
    }
    .doc-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 13px;
    }
    .doc-table th, .doc-table td {
      border: 0;
      border-bottom: 1px solid var(--sand);
      border-right: 1px solid var(--sand);
      padding: 11px 10px;
      text-align: center;
      vertical-align: middle;
      white-space: normal;
      overflow: visible;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .doc-table th:last-child, .doc-table td:last-child { border-right: 0; }
    .doc-table th {
      background: #7A5B45;
      color: #fff;
      font-weight: 800;
    }
    .doc-table td { color: var(--secondary); background: var(--surface); }
    .doc-table td:first-child {
      color: var(--cocoa);
      font-weight: 800;
      background: var(--cream);
    }
    .doc-table tbody tr:nth-child(even) td { background: #FBF7F2; }
    .doc-table tbody tr:nth-child(even) td:first-child { background: #F3E8DC; }
    .doc-table tbody tr:last-child td { border-bottom: 0; }
    footer.meta { margin-top: 24px; color: var(--secondary); font-size: 13px; }
    footer.meta p { margin: 0 0 4px; }
    @media print { body { background: #fff; } }
`

function page(doc, siblings, variant) {
  let body = renderBlocks(doc.blocks, variant)
  if (variant === 'ui') body = wrapUiSections(body)
  const css = variant === 'ui' ? UI_CSS : DOC_CSS
  const footer = metaLines(doc)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('\n      ')
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(doc.title)}</title>
  <style>${css}
  </style>
</head>
<body>
  <div class="wrap">
    ${body}
    <footer class="meta">
      ${footer}
    </footer>
  </div>
</body>
</html>
`
}

function indexPage(docs) {
  const rows = docs
    .map(
      (doc) => `<tr>
      <td>${escapeHtml(doc.title)}</td>
      <td><a href="./ui/${doc.id}.html">UI/UX</a></td>
      <td><a href="./doc/${doc.id}.html">문서형(표)</a></td>
      <td><a href="./${doc.id}.json">JSON</a></td>
    </tr>`,
    )
    .join('\n')
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>문서 목록</title>
  <style>
    body { margin: 0; background: #F8F4EF; color: #7A5B45; font-family: "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
    .wrap { max-width: 720px; margin: 0 auto; padding: 36px 18px; }
    h1 { font-size: 22px; }
    p { color: #8E6F5C; }
    table { width: 100%; border-collapse: collapse; background: #fff; }
    th, td { border: 1px solid #D9C7BA; padding: 10px 8px; text-align: left; }
    th { background: #F6EFE5; }
    a { color: #7A5B45; font-weight: 800; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>문서 목록</h1>
    <p>같은 원문, 레이아웃만 두 가지입니다. 문구는 같습니다.</p>
    <table>
      <thead><tr><th>문서</th><th>UI/UX</th><th>문서형(표)</th><th>JSON</th></tr></thead>
      <tbody>
    ${rows}
      </tbody>
    </table>
  </div>
</body>
</html>
`
}

const docs = []
for (const file of readdirSync(legalDir).sort()) {
  if (!file.endsWith('.json') || file === 'index.json') continue
  docs.push(JSON.parse(readFileSync(join(legalDir, file), 'utf8')))
}

mkdirSync(join(legalDir, 'ui'), { recursive: true })
mkdirSync(join(legalDir, 'doc'), { recursive: true })

for (const doc of docs) {
  writeFileSync(join(legalDir, 'ui', `${doc.id}.html`), page(doc, docs, 'ui'))
  writeFileSync(join(legalDir, 'doc', `${doc.id}.html`), page(doc, docs, 'doc'))
  console.log(`wrote ui/${doc.id}.html doc/${doc.id}.html`)
}

writeFileSync(join(legalDir, 'index.html'), indexPage(docs))

const catalog = {
  updatedAt: docs[0]?.effectiveDate ?? null,
  documents: docs.map((doc) => ({
    id: doc.id,
    title: doc.title,
    version: doc.version,
    announcedDate: doc.announcedDate,
    effectiveDate: doc.effectiveDate,
    uiHtmlPath: `/ui/${doc.id}.html`,
    docHtmlPath: `/doc/${doc.id}.html`,
    jsonPath: `/${doc.id}.json`,
    sourceFile: doc.sourceFile,
  })),
}
writeFileSync(join(legalDir, 'index.json'), `${JSON.stringify(catalog, null, 2)}\n`)
console.log('wrote index.html / index.json')
