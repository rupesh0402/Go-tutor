const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const root = path.resolve(__dirname, '..')

test('master map covers tracked files and links to existing files', (t) => {
  const doc = fs.readFileSync(path.join(root, 'docs', 'MASTER.md'), 'utf8')
  const entries = new Set()
  for (const [, link] of doc.matchAll(/^\| \[.*?\]\(([^)]+)\) \|/gm)) {
    const name = path
      .relative(root, path.resolve(root, 'docs', link))
      .split(path.sep)
      .join('/')
    assert.ok(!entries.has(name), 'Duplicate entry for ' + name)
    assert.ok(
      fs.existsSync(path.join(root, name)),
      'Remove stale entry for ' + name,
    )
    entries.add(name)
  }
  if (!fs.existsSync(path.join(root, '.git')))
    return t.diagnostic('Source archive. Checked links only.')
  const tracked = execFileSync('git', ['ls-files', '-z'], {
    cwd: root,
    encoding: 'utf8',
  })
  for (const name of tracked.split('\0').filter(Boolean)) {
    assert.ok(entries.has(name), 'Document ' + name + ' in MASTER.md')
  }
})

test('local Markdown links resolve from the containing document', () => {
  const documents = ['.', 'docs'].flatMap((dir) =>
    fs
      .readdirSync(path.join(root, dir))
      .filter((name) => name.endsWith('.md'))
      .map((name) => path.join(root, dir, name)),
  )
  for (const file of documents) {
    const text = fs.readFileSync(file, 'utf8')
    for (const [, target] of text.matchAll(/\[[^\]\n]+\]\(([^)\n]+)\)/g)) {
      if (/^(https?:|#|mailto:)/.test(target)) continue
      const dest = path.resolve(path.dirname(file), target.split('#')[0])
      assert.ok(
        fs.existsSync(dest),
        path.basename(file) + ' links to missing ' + target,
      )
    }
  }
})
