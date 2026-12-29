const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')
const exec = require('node:util').promisify(
  require('node:child_process').execFile,
)
const { create, upgrade } = require('../course')
const lessons = require('../lesson')

async function setup(t, id) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'tutor commands '))
  t.after(() => fs.rm(root, { recursive: true, force: true }))
  const file = await create(
    root,
    lessons.find((l) => l.id === id),
  )
  const cwd = path.dirname(file)
  const go = (...args) =>
    exec('go', args, { cwd, env: { ...process.env, GOWORK: 'off' } })
  return { root, file, cwd, go }
}
test('real run, build and executable preserve arguments', async (t) => {
  const { file, cwd, go } = await setup(t, 'hello')
  await fs.writeFile(
    file,
    'package main\nimport ("fmt";"os")\nfunc main(){fmt.Println(os.Args[1])}',
  )
  assert.equal((await go('run', 'main.go', 'two words')).stdout, 'two words\n')
  await go('build', '-o', 'hello', '.')
  assert.equal((await exec(path.join(cwd, 'hello'), ['ok'])).stdout, 'ok\n')
})
test('generated test fails then passes, reprocessing leaves edits untouched', async (t) => {
  const { root, file, cwd, go } = await setup(t, 'add')
  await fs.writeFile(file, 'package main\nfunc add(a,b int)int{return 0}')
  await assert.rejects(
    go('test', '-v'),
    (e) => e.code === 1 && e.stdout.includes('FAIL'),
  )
  await fs.writeFile(file, 'package main\nfunc add(a,b int)int{return a+b}')
  assert.match((await go('test', '-v')).stdout, /PASS: TestCoach/)
  await go('vet', './...')
  const coach = path.join(cwd, 'coach_test.go')
  await fs.writeFile(coach, '// personal tests')
  await upgrade(root)
  assert.equal(await fs.readFile(coach, 'utf8'), '// personal tests')
})
test('learner test has a real implementation to call', async (t) => {
  const { file, go } = await setup(t, 'table')
  await fs.writeFile(
    file,
    'package main\nimport "testing"\nfunc TestAllowed(t *testing.T){if !allowed(18){t.Fatal()}}',
  )
  assert.match(
    (await go('test', '-run', 'TestAllowed', '-v')).stdout,
    /PASS: TestAllowed/,
  )
})
