const test = require('node:test')
const assert = require('node:assert/strict')
const { Script } = require('node:vm')
const { check, lessons } = require('../src/engine')
const { explain } = require('../src/lessons/help/explain')
const { practice } = require('../src/lessons/help/practice')
const { reviewSource } = require('../src/lessons/learning/review')
const instructor = require('../src/instructor')
const experiments = lessons.filter((l) => l.experiment)
test('two deliberate failures across the full course', () => {
  assert.equal(experiments.length, 2)
  for (const l of experiments) assert.ok(l.experiment.pattern instanceof RegExp)
  assert.ok(lessons.length >= 57)
})
for (const l of experiments)
  test('reproduce ' + l.id + ' with real Go', async () => {
    await assert.rejects(
      check(l.id, 'package main\n' + l.example),
      l.experiment.pattern,
    )
  })
test('preserve the failing line, raw diagnostic and progressive help', () => {
  const message =
    '# command-line-arguments\n./main.go:2:9: cannot use "25" as int'
  const explainType = (n) =>
    explain(message, 'package main\nvar x int = "25"', {}, n)
  assert.equal(explainType(1).code, 'var x int = "25"')
  assert.equal(explainType(1).example, undefined)
  assert.match(explainType(2).example, /Atoi/)
  assert.match(explainType(4).guide, /Re-run/)
  assert.equal(explainType(4).raw, message)
  assert.match(explain('panic: assignment to entry in nil map').title, /map/)
  assert.match(explain('WARNING: DATA RACE').title, /Concurrent/)
  assert.match(explain('panic: send on closed channel').title, /closed/)
  assert.match(explain('arbitrary message').meaning, /known pattern/)
})
test('render valid sidebar script and expose relevant controls', () => {
  new Script(
    instructor
      .markup()
      .split(/<script[^>]*>/)[1]
      .split('</script>')[0],
  )
  const m = instructor.model(
    { mode: 'Guided', generated: true, id: 'pool', failures: 3 },
    {},
    true,
  )
  assert.ok(
    m.actions.includes('compare') &&
      m.actions.includes('lab') &&
      m.trace.length > 2,
  )
  assert.ok(
    instructor
      .model({ complete: true }, {}, false)
      .actions.includes('startProject'),
  )
  assert.ok(practice('allocations')['measure_test.go'].includes('FuzzAppend'))
  assert.ok(practice('sqlquery')['sqlite.cjs'].includes('DatabaseSync'))
  assert.match(reviewSource('go func(){}()', {}), /goroutine/)
})
for (const [id, choice] of Object.entries(
  require('../src/lessons/catalog/alternatives'),
)) {
  test('grade alternative · ' + id, async () => {
    const show = (failures) =>
      instructor.model({ id, mode: 'Guided', failures }, {}, true).alternative
    assert.equal(show(2), undefined)
    assert.equal(show(3), choice)
    await check(id, choice.code)
  })
}
test('give actionable targeted explanations for common Go mistakes', () => {
  for (const [raw, title] of [
    ['panic: runtime error: integer divide by zero', /zero/],
    ['cannot assign to struct field users[id].age in map', /Map/],
    ['invalid operation: a == b (slice can only be compared to nil)', /Slice/],
    [
      'multiple-value read() (value of type (int, error)) in single-value context',
      /results/,
    ],
    ['assignment mismatch: 1 variable but f returns 2 values', /results/],
    ['panic: close of nil channel', /channel/],
    ['constant 256 overflows uint8', /range/],
    [
      'syntax error: non-declaration statement outside function body',
      /function/,
    ],
    ['not enough arguments in call to fmt.Printf', /arguments/],
    [
      'invalid operation: a + b (mismatched types string and int)',
      /Incompatible/,
    ],
  ])
    assert.match(explain(raw).title, title, raw)
})
