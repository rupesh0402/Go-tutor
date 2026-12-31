const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises'),
  os = require('node:os'),
  path = require('node:path')
const { chapters, nextChapter } = require('../src/projects/portfolio')
const tickets = require('../src/projects/tickets')
const { create, grade, readSources } = require('../src/projects/project')
test('carry saved code into a fresh ledger chapter and leave the earlier attempt intact', async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'ledger-test-'))
  t.after(() => fs.rm(root, { recursive: true, force: true }))
  let spec = chapters[0]
  assert.equal(chapters.length, 18)
  for (const ref of chapters) {
    const dir = await create(root, spec)
    const attempt = await readSources(dir)
    const solution = { ...ref.solution }
    if (ref.chapter > 1) assert.match(attempt['main.go'], /my edit/)
    solution['main.go'] += '\n// my edit\n'
    for (const [name, text] of Object.entries(solution))
      await fs.writeFile(path.join(dir, name), text)
    const saved = await readSources(dir)
    await grade(saved, undefined, spec)
    spec = nextChapter(ref, saved)
    assert.deepEqual(await readSources(dir), saved)
  }
  assert.equal(spec, undefined)
})
for (const spec of tickets)
  test(spec.title, async () => {
    await assert.rejects(grade(spec.files, undefined, spec), /FAIL/)
    await assert.rejects(
      grade(
        {
          ...spec.solution,
          'regression_test.go':
            'package main\nimport "testing"\nfunc TestRegression(t *testing.T){}',
        },
        undefined,
        spec,
      ),
      /missed the original bug/,
    )
    await grade(spec.solution, undefined, spec)
  })
