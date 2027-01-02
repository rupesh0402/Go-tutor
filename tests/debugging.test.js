const test = require('node:test')
const assert = require('node:assert/strict')
const { starter, next } = require('../src/course')
const { check, lessons } = require('../src/engine')
const { diagnose } = require('../src/lessons/help/diagnosis')
const incidents = lessons.filter((l) => l.track === 'debugging')

test('debugging follows services and leads to interviews', () => {
  assert.equal(incidents.length, 4)
  assert.equal(next('server', {}), incidents[0])
  assert.equal(next('blocked', {}).id, 'search')
  assert.equal(next('snapshot', { phantom: { passes: 1 } }).id, 'lostwrites')
})
for (const lesson of incidents) {
  test('reject broken starter · ' + lesson.id, async () => {
    const src = starter(lesson)
    assert.ok(src.includes(lesson.broken))
    await assert.rejects(check(lesson.id, src), /--- FAIL: TestCoach/)
  })
  test('diagnose before repair · ' + lesson.id, async () => {
    const { log, choices, cause } = lesson.incident
    assert.ok(choices.includes(cause))
    for (const answer of [undefined, ...choices]) {
      const calls = []
      const proceed = await diagnose(lesson, {
        showInformationMessage(...args) {
          calls.push(args)
          return answer
        },
      })
      assert.equal(calls[0][1].detail, log)
      assert.equal(proceed, !!answer)
      if (!answer) assert.equal(calls.length, 1)
      else
        assert.ok(
          calls[1][0].startsWith(
            answer === cause ? 'Correct.' : 'Cause — ' + cause,
          ),
        )
    }
  })
}
