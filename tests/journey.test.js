const test = require('node:test')
const assert = require('node:assert/strict')
const { check, lessons } = require('../src/engine')

test('mean reports the actual failing case and checks both zero positions', async () => {
  for (const [condition, error] of [
    ['a == 0', /mean\(0, 10\) got 0, want 5/],
    ['b == 0', /mean\(10, 0\) got 0, want 5/],
    ['a < 0', /mean\(-5, 2\) got 0, want -1.5/],
  ]) {
    await assert.rejects(
      check(
        'mean',
        'package main\nfunc mean(a,b int) float64 { if ' +
          condition +
          ' { return 0 }; return float64(a+b)/2 }',
      ),
      error,
    )
  }
})
const m = require('../src/lessons/mastery')
const j = require('../src/lessons/journey')
test('learning stages partition the course, profiles resolve and review gives an actionable recommendation', () => {
  const ids = j.stages.flatMap((s) => s.ids)
  assert.equal(ids.length, 75)
  assert.deepEqual(new Set(ids), new Set(lessons.map((l) => l.id)))
  for (const [, start] of Object.values(j.paths))
    assert.ok(lessons.lookup(start))
  const state = m.initial()
  assert.match(j.dashboard(state, {}).advice, /Hello/)
  const history = {
    hello: { passes: 1 },
    add: { passes: 1 },
    bill: { passes: 1 },
  }
  assert.match(j.dashboard(state, history).advice, /Personal introduction/)
  for (const frames of Object.values(require('../src/lessons/visuals').scenes))
    assert.ok(
      frames.length >= 3 &&
        frames.every((f) => typeof f === 'string' && f.length),
    )
})
test('remembered skills use calendar intervals, then a miss schedules fresh coding', () => {
  const s = m.initial(),
    h = { hello: { passes: 1, independent: 1 } }
  s.placement = m.placement.map(() => true)
  s.skills.hello = { recall: true, edge: true }
  let now = 1000
  m.record(s, { id: 'hello', kind: 'teach' }, true, now)
  for (const days of [1, 3, 7, 14, 30]) {
    now += days * 86400000
    assert.equal(s.skills.hello.reviewAt, now)
    assert.deepEqual(j.dashboard(s, h, now - 1).due, [])
    const task = m.next(s, h, now)
    assert.ok(task.scheduled)
    m.record(s, task, true, now)
    assert.ok(s.skills.hello.retained)
  }
  m.record(
    s,
    m.next(s, h, s.skills.hello.reviewAt),
    false,
    s.skills.hello.reviewAt,
  )
  assert.ok(s.skills.hello.redo)
  assert.equal(s.skills.hello.reviewAt, undefined)
})
test('all lessons offer runnable examples and changed inputs have verified outcomes', async () => {
  const { examples, program } = require('../src/lessons/foundations')
  const { run } = require('../src/lessons/experiment')
  assert.equal(Object.keys(examples).length, 75)
  for (const { id } of lessons.slice(18)) {
    const { before, after, changed } = examples[id][8]
    const original = program(id).split('\n').slice(1).join('\n')
    const source = original.replace(before, after)
    assert.notEqual(source, original, id)
    assert.notEqual(changed, examples[id][4], id)
    assert.equal((await run(source)).trim(), changed, id)
  }
})
test('preserve pre-upgrade reviews while providing new independent contracts', async () => {
  const { review } = require('../src/lessons/adaptive')
  const answers = require('../src/lessons/answers')
  for (const l of lessons.slice(0, 18))
    assert.notEqual(review(l).task, l.task, l.id)
  const l = lessons.lookup('bill')
  assert.equal(review(l, 1).signature, l.signature)
  await check('bill', answers.bill, true, undefined, 1)
  await assert.rejects(check('bill', answers.bill, true), /shipping/)
})
test('mentor limits code and keeps unrelated learner data out of the preview', () => {
  const { prompt } = require('../src/lessons/mentor')
  const text = prompt(
    'Mock interview',
    lessons[1],
    'advanced',
    { mistakes: { types: 2 }, private: 'do not send' },
    'Hindi',
    'why?',
    'x'.repeat(1500) + 'private',
  )
  assert.match(text, /Hindi/)
  assert.match(text, /types/)
  assert.doesNotMatch(text, /private|do not send/)
})
