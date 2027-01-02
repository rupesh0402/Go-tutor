const test = require('node:test')
const assert = require('node:assert/strict')
const { lessons, check } = require('../src/engine')
const {
  answer,
  detail,
  eligible,
  scheduler,
} = require('../src/lessons/help/coaching')
const adaptive = require('../src/lessons/learning/adaptive')
test('interfaces follow five combined exercises', () => {
  assert.equal(lessons.length, 75)
  assert.equal(lessons[0].name, '01 · Hello, Go!')
  assert.equal(lessons[1].id, 'add')
  assert.equal(lessons[18].id, 'invoice')
  assert.equal(lessons[23].id, 'describe')
  assert.ok(lessons.every(Boolean))
  assert.equal(lessons.lookup('mean').id, 'mean')
})
for (const l of lessons.all) {
  test('reference · ' + l.id, async () => {
    const code = answer(l)
    assert.ok(code?.startsWith('package main'))
    await check(l.id, code)
    if (adaptive.review(l).signature !== l.signature)
      await check(l.id, answer({ ...l, review: true }), true)
  })
}
test('diagnostics identify missing imports and boundary values', () => {
  assert.match(detail('main.go:3:1: undefined: http', lessons[0]), /net\/http/)
  assert.match(
    detail('--- FAIL: TestCoach\n coach_test.go:2: got 3, want 4', lessons[0]),
    /got 3, want 4/,
  )
})
test('auto checks require a generated, trusted, guided lesson', () => {
  const r = { mode: 'Guided', id: 'batch', generated: true }
  const f = '/practice/go-batch-abc/main.go'
  assert.ok(eligible(r, f, '/practice', true))
  for (const change of [
    { mode: 'Challenge' },
    { paused: true },
    { generated: false },
    { checked: true },
  ])
    assert.ok(!eligible({ ...r, ...change }, f, '/practice', true))
  assert.ok(!eligible(r, f, '/practice', false))
  assert.ok(!eligible(r, '/other/main.go', '/practice', true))
})
test('typing debounces and disabling cancels pending and running jobs', async () => {
  const s = scheduler(5),
    runs = []
  s.schedule(() => runs.push('stale'))
  s.schedule((signal) => runs.push(signal))
  await new Promise((r) => setTimeout(r, 25))
  s.schedule(() => runs.push('cancelled'))
  s.cancel()
  await new Promise((r) => setTimeout(r, 20))
  assert.equal(runs.length, 1)
  assert.ok(runs[0].aborted)
})
test('a hanging run can be cancelled', async () => {
  const c = new AbortController()
  const p = check('hello', 'package main\nfunc main(){for{}}', false, c.signal)
  setTimeout(() => c.abort(), 800)
  await assert.rejects(p, /Cancelled|aborted/)
})
test('a stub main cannot pass the invoice task', async () => {
  await assert.rejects(
    check(
      'invoice',
      answer(lessons.lookup('invoice')).replace(
        /fmt.Println\(invoice.*\)/,
        'fmt.Println(0)',
      ),
    ),
    /Expected.*22.5/,
  )
})
