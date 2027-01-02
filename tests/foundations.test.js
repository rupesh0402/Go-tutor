const test = require('node:test')
const assert = require('node:assert/strict')
const { inspect, check, guidance, lessons } = require('../src/engine')
const { examples, program } = require('../src/lessons/catalog/foundations')
const { run } = require('../src/lessons/views/experiment')
const {
  guide,
  prerequisites,
  explainLine,
} = require('../src/lessons/help/guide')
test('all walkthroughs use earlier prerequisites and include a practice plan', () => {
  for (const l of lessons) {
    assert.ok(
      prerequisites(l.id).every((p) => lessons.indexOf(p) < lessons.indexOf(l)),
    )
    assert.ok(guide(l, {}).every(([heading, text]) => heading && text))
  }
})
test('live feedback distinguishes grouped inputs, mixed types and return types', async () => {
  const src = 'package main\nfunc add(x int, y string) int {return x}'
  const info = await inspect(src)
  assert.match(guidance('add', src, info), /signature/)
  assert.match(
    explainLine(src.split('\n')[1], info, lessons.lookup('add')),
    /int, string/,
  )
  const valid = src.replace('y string', 'y int')
  assert.match(guidance('add', valid, await inspect(valid)), /Ready to run/)
})
test('behavior alone cannot pass declaration, branch or loop exercises', async () => {
  for (const [id, body] of Object.entries({
    bill: 'return price*qty+3',
    clamp: 'return max(0,min(n,100))',
    sum: '// for\nreturn n*(n+1)/2',
    label: 'return "ok"',
    filter: 'return nums',
  }))
    await assert.rejects(
      check(
        id,
        'package main\n' + lessons.lookup(id).signature + '{' + body + '}',
      ),
      /Practice goal/,
    )
})
for (const id of Object.keys(examples))
  test('run experiment · ' + id, async () =>
    assert.equal((await run(program(id))).trim(), examples[id][4]),
  )
test('project assessment requires independent skills and preserves practice', async (t) => {
  const fs = require('node:fs/promises'),
    os = require('node:os'),
    path = require('node:path')
  const { readiness, catalog } = require('../src/projects/catalog')
  const { create, readSources } = require('../src/projects/project')
  const m = require('../src/lessons/learning/mastery')
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'project-readiness-'))
  t.after(() => fs.rm(root, { recursive: true, force: true }))
  const state = m.initial(),
    history = {}
  for (const spec of catalog) {
    const first = readiness(spec, m.initial(), {})
    assert.ok(first.missing.length)
    for (const l of first.missing) {
      history[l.id] = { passes: 1, independent: 1 }
      state.skills[l.id] = { recall: true, edge: true }
    }
    assert.equal(readiness(spec, state, history).missing.length, 0)
    const dir = await create(root, spec, true)
    assert.ok(
      Object.values(await readSources(dir)).every((text) => text === ''),
    )
  }
})
