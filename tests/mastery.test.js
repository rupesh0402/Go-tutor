const test = require('node:test')
const assert = require('node:assert/strict')
const m = require('../src/lessons/learning/mastery')
const bank = require('../src/lessons/catalog/exam')
const lessons = require('../src/lesson')
const placed = () => ({
  ...m.initial(),
  placement: m.placement.map(() => true),
})
test('all lessons have usable prompts, explicit answers and teaching criteria', () => {
  assert.equal(Object.keys(bank).length, lessons.length)
  for (const l of lessons) {
    const q = bank[l.id]
    for (const text of Object.values(q)) assert.ok(text)
    assert.notEqual(q.recall, q.edge)
    assert.ok(
      m.matches(
        q.answer === 'application/json' ? q.answer : q.answer.split('/')[0],
        q.answer,
      ),
    )
    assert.ok(!m.matches('', q.result))
  }
  assert.ok(m.matches('application/json', bank.jsonReply.answer))
  assert.ok(!m.matches('json', bank.jsonReply.answer))
  assert.deepEqual(
    new Set(m.final.map(([id]) => id)),
    new Set(lessons.map((l) => l.id)),
  )
  assert.equal(m.final.length, lessons.length)
  assert.equal(
    new Set(m.final.map(([id]) => lessons.lookup(id).track)).size,
    13,
  )
})
test('placement resumes and does not promote a learner or store responses', async () => {
  const s = m.initial()
  let maps = 0
  const ui = {
    showInputBox: async () => 'private answer',
    showInformationMessage: async () => 'Keep current lesson',
  }
  await m.tutor(
    ui,
    s,
    {},
    async () => {},
    () => {},
    () => maps++,
  )
  assert.equal(maps, 1)
  assert.equal(s.placement.length, 5)
  assert.ok(!JSON.stringify(s).includes('private'))
  assert.equal(m.next(s, {}).kind, 'learn')
  assert.equal(m.level(s, { hello: { passes: 1 } }, 'hello'), 0)
})
test('a correction with a hint cannot earn recall credit', async () => {
  const s = placed(),
    history = { hello: { passes: 1 } }
  const inputs = ['wrong', 'main']
  await m.tutor(
    {
      showInputBox: async () => inputs.shift(),
      showInformationMessage: async () => undefined,
    },
    s,
    history,
    async () => {},
  )
  assert.equal(m.level(s, history, 'hello'), 0)
  assert.equal(s.skills.hello.misses, 1)
  assert.equal(m.next(s, history).kind, 'learn')
})
test('review requires other practice or a day and a miss lowers the level', () => {
  const s = placed(),
    h = { hello: { passes: 1 } }
  m.record(s, m.next(s, h, 0), true, 0)
  assert.equal(m.level(s, h, 'hello'), 3)
  assert.equal(m.next(s, h, 1).kind, 'learn')
  const task = m.next(s, h, 86400000)
  assert.equal(task.kind, 'edge')
  m.record(s, task, false, 86400000)
  assert.equal(m.level(s, h, 'hello'), 1)
  s.turn += 2
  assert.equal(m.next(s, h, 86400001).kind, 'edge')
})
test('simulate every assessment across reloads, failed final, recovery and practical', () => {
  let s = placed()
  const h = Object.fromEntries(
    lessons.map((l) => [l.id, { passes: 1, independent: 0 }]),
  )
  let seen = new Set(),
    failed = false
  for (let i = 0; i < 600; i++) {
    const task = m.next(s, h, i * 86400001)
    seen.add(task.kind)
    if (task.kind === 'complete') break
    if (task.kind === 'code') h[task.id].independent++
    if (task.kind === 'final' && !failed && s.final === 2) {
      m.record(s, task, false, i * 86400001)
      assert.equal(s.final, 0)
      assert.equal(m.level(s, h, task.id), 0)
      failed = true
    } else m.record(s, task, true, i * 86400001)
    s = JSON.parse(JSON.stringify(s))
  }
  assert.equal(s.complete, true)
  assert.ok(failed)
  assert.deepEqual([...seen].sort(), [
    'code',
    'complete',
    'edge',
    'final',
    'practical',
    'recall',
    'retention',
    'teach',
  ])
  assert.match(m.map(s, h), /75\/75 at level 5/)
})
test('an older skill can fall after a missed retention check', () => {
  const s = placed(),
    h = { hello: { passes: 1, independent: 1 } }
  s.skills.hello = { recall: true, edge: true, taught: true, due: 0 }
  s.turn = 20
  const task = m.next(s, h)
  assert.equal(task.kind, 'retention')
  m.record(s, task, false)
  assert.ok(m.level(s, h, 'hello') < 5)
  assert.equal(m.next(s, h).kind, 'learn')
})
test('easier gives practice, harder launches a fresh check, neither grants recall', async () => {
  for (const request of ['easier', 'harder', '?']) {
    const s = placed(),
      inputs = [request, 'main']
    let launched
    await m.tutor(
      {
        showInputBox: async () => inputs.shift(),
        showInformationMessage: async () => undefined,
      },
      s,
      { hello: { passes: 1 } },
      async () => {},
      (task) => {
        launched = task
      },
    )
    assert.equal(m.level(s, { hello: { passes: 1 } }, 'hello'), 0)
    if (request === 'harder') assert.equal(launched.kind, 'code')
  }
})
