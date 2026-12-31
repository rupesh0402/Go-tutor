const test = require('node:test')
const assert = require('node:assert/strict')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs/promises')
const project = require('../src/projects/project')
const solution = require('../src/projects/solution')

async function setup(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'practice project '))
  t.after(() => fs.rm(root, { recursive: true, force: true }))
  const dir = await project.create(root)
  return { root, dir }
}
test('restart preserves prior attempts and restores pristine tests', async (t) => {
  const { dir, root } = await setup(t)
  const first = await project.readSources(dir)
  await fs.writeFile(path.join(dir, 'words.go'), 'my attempt')
  const other = await project.create(root)
  assert.notEqual(other, dir)
  assert.equal((await project.readSources(dir))['words.go'], 'my attempt')
  assert.deepEqual(await project.readSources(other), first)
  assert.deepEqual((await fs.readdir(other)).sort(), [
    'PROJECT.md',
    'go.mod',
    'main.go',
    'words.go',
    'words_test.go',
  ])
})
test('grade only the two saved sources in a clean module', async (t) => {
  const { dir } = await setup(t)
  for (const file of ['words_test.go', 'go.mod', 'extra.go'])
    await fs.writeFile(path.join(dir, file), 'invalid')
  await assert.rejects(
    project.grade(await project.readSources(dir)),
    /FAIL: TestCountWords/,
  )
  for (const [name, src] of Object.entries(solution))
    await fs.writeFile(path.join(dir, name), src)
  await project.grade(await project.readSources(dir))
  assert.equal(await fs.readFile(path.join(dir, 'go.mod'), 'utf8'), 'invalid')
})
test('reject lost error causes and a missing CLI entry point', async () => {
  const change = (from, to) => ({
    ...solution,
    'main.go': solution['main.go'].replace(from, to),
  })
  await assert.rejects(
    project.grade(change('words: %w', 'words: %v')),
    /wrap the read failure/,
  )
  await assert.rejects(
    project.grade(change('func main()', 'func removed()')),
    /main|entry point/,
  )
})
test('refuse linked sources', async (t) => {
  const { dir } = await setup(t)
  const source = path.join(dir, 'words.go')
  await fs.unlink(source)
  await fs.symlink('main.go', source)
  await assert.rejects(project.readSources(dir), /regular source file/)
})
for (const spec of project.catalog.slice(1)) {
  test('create, reject and repair ' + spec.title, async (t) => {
    const { root } = await setup(t)
    const dir = await project.create(root, spec)
    assert.equal(project.identify(dir), spec)
    await assert.rejects(
      project.grade(await project.readSources(dir), undefined, spec),
      /FAIL:/,
    )
    for (const [name, src] of Object.entries(spec.solution))
      await fs.writeFile(path.join(dir, name), src)
    await project.grade(await project.readSources(dir), undefined, spec)
  })
}
