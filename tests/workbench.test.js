const test = require('node:test')
const assert = require('node:assert/strict')
const lessons = require('../src/lesson')
const { run } = require('../src/lessons/views/experiment')
const bench = require('../src/lessons/views/workbench')
const { model } = require('../src/instructor')

test('give each learner a plan and a way to check their understanding without sharing code', () => {
  for (const l of lessons) {
    const m = model({ id: l.id, mode: 'Guided' }, {}, true)
    assert.ok(m.workbench.plan && m.workbench.edge && m.workbench.explain, l.id)
    assert.ok(!m.workbench.solution)
    assert.equal(
      model({ id: l.id, mode: 'Challenge' }, {}, true).workbench,
      undefined,
    )
    assert.equal(m.actions.includes('rehearse'), lessons.indexOf(l) < 18)
  }
})
for (const l of lessons.slice(0, 18)) {
  test('rehearse ' + l.id + ' with real Go', async () => {
    const task = bench.exercise(l)
    assert.match(task.start, /TODO/)
    assert.notEqual((await run(task.start)).trim(), task.output)
    assert.equal((await run(task.solved)).trim(), task.output)
    assert.ok(bench.feedback(task.output, task.output).includes('match'))
    assert.ok(bench.feedback('wrong', task.output).includes('line 1'))
  })
}
