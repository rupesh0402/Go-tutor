// Resolve published URLs against this build, including the reader's hash routes.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const base = 'https://rupesh0402.github.io/Go-tutor/'
const files = new Map(
  ['site/index.html', 'dist/Go-Guide.html', 'dist/Go-Tutor.html'].map(
    (path) => [path.split('/')[1], fs.readFileSync(path, 'utf8')],
  ),
)
const ids = require('../src/lessons/views/handbook').library()
let count = 0
function check(target) {
  const url = new URL(target, base)
  if (url.origin !== new URL(base).origin) return
  assert.ok(url.href.startsWith(base), target)
  const name = url.pathname.slice(new URL(base).pathname.length) || 'index.html'
  const html = files.get(name)
  assert.ok(html, target)
  const id = decodeURIComponent(url.hash.slice(1))
  if (id)
    assert.ok(
      name === 'Go-Guide.html'
        ? Object.hasOwn(ids, id) && html.includes(JSON.stringify(id))
        : html.includes('id="' + id + '"'),
      target,
    )
  count++
}
for (const [, href] of files.get('index.html').matchAll(/href="([^"]+)"/g))
  check(href)
for (const file of ['README.md', 'docs/GUIDE.md'])
  for (const [, url] of fs
    .readFileSync(file, 'utf8')
    .matchAll(/\]\((https?:\/\/[^)]+)\)/g))
    check(url)
console.log('Checked %d Pages links', count)
