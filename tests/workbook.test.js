const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const { promisify } = require('node:util')
const exec = promisify(require('node:child_process').execFile)
const lessons = require('../src/lesson')
const workbook = require('../scripts/workbook')

test('build a portable workbook, check a saved answer and protect existing attempts', async (t) => {
  const parent = await fs.mkdtemp(
    path.join(require('node:os').tmpdir(), 'Go workbook '),
  )
  t.after(() => fs.rm(parent, { recursive: true, force: true }))
  const root = path.join(parent, 'course')
  await workbook.create(root)
  const cli = (...args) =>
    exec(process.execPath, [path.join(root, 'check.js'), ...args], {
      cwd: parent,
    })
  const index = await fs.readFile(path.join(root, 'START.md'), 'utf8')
  await fs.access(path.join(root, 'Go-Guide.html'))
  for (const [i, l] of lessons.entries()) {
    const name = workbook.name(l, i)
    assert.ok(index.includes(name))
    const dir = path.join(root, name)
    const brief = await fs.readFile(path.join(dir, 'README.md'), 'utf8')
    assert.ok(brief.includes(l.title))
    assert.ok(brief.includes('../Go-Guide.html#' + l.id))
    assert.ok(
      (await fs.readFile(path.join(dir, 'answer.txt'), 'utf8')).includes(
        'package main',
      ),
    )
    if (l.test) await fs.access(path.join(dir, 'coach_test.go'))
  }
  const file = path.join(root, '02-add', 'main.go')
  await fs.writeFile(file, 'package main\nfunc add(a,b int) int {return a-b}')
  await assert.rejects(
    cli('2'),
    (err) => err.stdout.includes('want') && err.stdout.includes('Trace'),
  )
  await fs.writeFile(file, 'package main\nfunc add(a,b int) int {return a+b}')
  assert.match((await cli('02')).stdout, /Passed/)
  await assert.rejects(cli('../1'))
  await assert.rejects(workbook.create(root), { code: 'EEXIST' })
  assert.match(await fs.readFile(file, 'utf8'), /a\+b/)
})
