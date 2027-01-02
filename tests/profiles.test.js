const { test } = require('node:test')
const assert = require('node:assert/strict')
const p = require('../src/lessons/learning/profiles')
const m = require('../src/lessons/learning/mastery')
const snapshot = () => ({
  format: p.format,
  resume: 'mean',
  history: { add: { passes: 1, independent: 1, mistakes: { syntax: 1 } } },
  mastery: {
    ...m.initial(),
    path: 'beginner',
    skills: { add: { recall: true, edge: true, taught: true, reviewAt: 100 } },
    projects: { ledger01: { practice: true } },
  },
})
test('backup restores progress without accepting source, paths or auto execution', () => {
  const data = p.portable({
    ...snapshot(),
    session: { uri: 'file:///outside', auto: true },
    secret: 'private',
  })
  assert.doesNotMatch(JSON.stringify(data), /private|outside|auto/)
  assert.equal(m.level(data.mastery, data.history, 'add'), 5)
  assert.deepEqual(p.portable(JSON.parse(JSON.stringify(data))), data)
  assert.equal(data.mastery.projects.ledger01.practice, true)
  assert.equal(data.mastery.skills.add.reviewAt, 100)
})
test('reject malformed attempts and unknown IDs', () => {
  for (const bad of [
    { format: 'unknown' },
    { resume: '../file' },
    { history: { hello: { attempts: -1 } } },
    { history: { constructor: {} } },
    { mastery: { ...m.initial(), final: 76 } },
    { mastery: { ...m.initial(), placement: [1] } },
  ])
    assert.throws(() => p.portable({ ...snapshot(), ...bad }))
})
test('fresh start is reversible and switching preserves both histories', async () => {
  const db = new Map([
    ['history', snapshot().history],
    ['mastery', snapshot().mastery],
  ])
  let command,
    action = 'new',
    resume
  const ui = {
    showQuickPick: async (choices) => choices.find((x) => x.action === action),
    showInputBox: async () => 'Student 2',
    showErrorMessage: assert.fail,
  }
  p.register(
    { window: ui },
    (_, fn) => {
      command = fn
    },
    { get: (k, d) => db.get(k) ?? d },
    () => ({ id: 'mean' }),
    () => true,
    (changes, id) => {
      for (const [k, v] of Object.entries(changes)) db.set(k, v)
      resume = id
    },
  )
  await command()
  assert.equal(db.get('learner'), 'Student 2')
  assert.deepEqual(db.get('history'), {})
  assert.equal(resume, 'hello')
  db.set('history', { hello: { passes: 2 } })
  action = 'switch'
  await command()
  assert.equal(db.get('learner'), 'Default')
  assert.equal(db.get('history').add.passes, 1)
  assert.equal(db.get('savedLearners')[0].data.history.hello.passes, 2)
  assert.equal(resume, 'mean')
})
