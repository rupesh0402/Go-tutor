const test = require('node:test')
const assert = require('node:assert/strict')
const { check, lessons } = require('../src/engine')
const interviews = require('../src/lessons/learning/interviews')
const { starter } = require('../src/course')
const { model } = require('../src/instructor')
const { portable, format } = require('../src/lessons/learning/profiles')

for (const r of interviews.rounds) {
  test('check two approaches and a broken answer for ' + r.id, async () => {
    assert.equal(lessons.lookup(r.id), undefined)
    const code = (body) => starter(r) + r.signature + '{\n' + body + '\n}'
    await assert.rejects(check(r.id, code(r.wrong)), /--- FAIL: TestCoach/)
    await check(r.id, code(r.answer))
    await check(r.id, code(r.alternative))
  })
}
test('keep timed tasks and deadlines across reloads, hide solutions and separate course scores', () => {
  const round = interviews.rounds[0]
  const run = {
    id: round.id,
    assessment: 'interview',
    mode: 'Interview',
    started: 1000,
    deadline: 901000,
    failures: 4,
    runs: 2,
  }
  const m = model(JSON.parse(JSON.stringify(run)), {}, true, 'Check failed')
  assert.match(m.mode, /Time up/)
  assert.equal(m.task, round.task)
  assert.equal(m.solution, undefined)
  assert.deepEqual(m.actions, ['check', 'submit', 'endInterview'])
  const pass = interviews.result(undefined, run, true, 900999)
  assert.equal(pass.onTime, 1)
  const late = interviews.result(pass, run, true, 901000)
  assert.equal(late.onTime, 1)
  assert.equal(late.late, true)
  const ended = interviews.result(late, run, false, 10000)
  assert.equal(ended.attempts, 3)
  const summary = interviews.debrief(round, ended)
  for (const word of [
    'Correctness',
    'Edge cases',
    'Complexity',
    'Trade-off',
    'without submission',
  ])
    assert.ok(summary.includes(word))
  const results = { [round.id]: ended }
  assert.notEqual(interviews.options(results)[0].id, round.id)
  const backup = {
    format,
    mastery: {
      ...require('../src/lessons/learning/mastery').initial(),
      interviews: results,
    },
    history: {},
  }
  assert.deepEqual(portable(backup).mastery.interviews, results)
  results.unknown = pass
  assert.throws(() => portable(backup))
})
test('offer six distinct interviews with clear time budgets and tested example files', async (t) => {
  const fs = require('node:fs/promises')
  const path = require('node:path')
  const dir = await fs.mkdtemp(path.join(require('node:os').tmpdir(), 'timed-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  assert.equal(new Set(interviews.rounds.map((r) => r.id)).size, 6)
  for (const r of interviews.rounds) {
    assert.ok(r.minutes >= 10 && r.minutes <= 45)
    const file = await require('../src/course').create(dir, r)
    assert.ok((await fs.readFile(file, 'utf8')).includes(r.signature))
    const folder = path.dirname(file)
    await fs.unlink(path.join(folder, 'coach_test.go'))
    await require('../src/course').prepare(folder, r)
    assert.match(
      await fs.readFile(path.join(folder, 'coach_test.go'), 'utf8'),
      /func TestCoach/,
    )
  }
})

test('graded interview choices show each difficulty before starting', () => {
  const levels = interviews
    .options()
    .map((item) => item.description.split(' · ')[0])
  assert.deepEqual([...new Set(levels)].sort(), ['Easy', 'Hard', 'Medium'])
})
