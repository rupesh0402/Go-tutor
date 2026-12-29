const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const root = path.resolve(__dirname, '..')

test('master map covers tracked files and links to existing files', (t) => {
  const doc = fs.readFileSync(path.join(root, 'MASTER.md'), 'utf8')
  const entries = new Set()
  for (const [, name] of doc.matchAll(/^\| \[.*?\]\(([^)]+)\) \|/gm)) {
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
