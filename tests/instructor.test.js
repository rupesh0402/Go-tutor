const { test } = require('node:test')
const assert = require('node:assert/strict')
const { model, location } = require('../instructor')
const guided = { id: 'mean', mode: 'Guided' }
test('guided state includes progress, examples and the correct terminal command', () => {
  const m = model(
    guided,
    { hello: { passes: 3 } },
    true,
    'Convert first',
    4,
    false,
  )
  assert.equal(m.count, 1)
  assert.equal(m.line, 4)
  assert.ok(m.example && m.concept && m.actions.includes('help'))
  assert.equal(m.command, 'go test -v')
  assert.equal(
    model({ ...guided, id: 'hello' }, {}, true).command,
    'go run main.go',
  )
})
test('challenge and interview withhold guidance', () => {
  for (const mode of ['Interview', 'Challenge']) {
    const m = model({ ...guided, mode }, {}, true, 'Task', 4)
    assert.ok(
      !m.example && !m.concept && !m.line && !m.actions.includes('help'),
    )
  }
})
test('inactive, paused and complete states do not expose lesson details', () => {
  for (const s of [
    undefined,
    guided,
    { ...guided, paused: true },
    { ...guided, complete: true },
  ]) {
    const m = model(s, {}, false)
    assert.ok(!m.task && !m.command && !m.example)
  }
})
test('only source diagnostics inside the current document get highlights', () => {
  const doc = { lineCount: 4 }
  assert.equal(location('main.go:3:4: missing path', doc), 3)
  assert.equal(
    location('# command-line-arguments\n./main.go:2: undefined: i', doc),
    2,
  )
  assert.equal(location('age_test.go:4:1: missing', doc), 4)
  for (const str of [
    'coach_test.go:2: bad',
    'main.go:40:1: EOF',
    'main.go:0:2: bad',
  ])
    assert.equal(location(str, doc), undefined)
})
