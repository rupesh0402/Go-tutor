const { test } = require('node:test')
const assert = require('node:assert/strict')
const { model, location } = require('../src/instructor')
const guided = { id: 'mean', mode: 'Guided' }
test('guided state includes progress, examples and the correct terminal command', () => {
  const m = model(
    guided,
    { invoice: { passes: 3 } },
    true,
    'Convert first',
    4,
    false,
  )
  assert.ok(m.actions.includes('explainTerminal'))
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
test('keeps guided hints and previous feedback while editing', () => {
  const lesson = require('../src/lesson').lookup('mean')
  const m = model(
    { ...guided, hints: 1 },
    {},
    true,
    'Next',
    undefined,
    false,
    'Prior failure',
  )
  assert.equal(m.hint, lesson.hints[0])
  assert.equal(m.previous, 'Prior failure')
  const challenge = model(
    { ...guided, mode: 'Challenge', hints: 1 },
    {},
    true,
    'Task',
    undefined,
    false,
    'Prior failure',
  )
  assert.equal(challenge.hint, undefined)
  assert.equal(challenge.previous, undefined)
})
test('worked solution appears on the third failed submission in each mode', () => {
  for (const mode of ['Guided', 'Challenge', 'Interview']) {
    const show = (failures) =>
      model({ id: 'pair', mode, failures }, {}, true, 'Try again', 1, false)
        .solution
    assert.equal(show(2), undefined)
    assert.match(show(3), /package main/)
    assert.equal(show(0), undefined)
  }
})
test('guided discussions probe, explain and retest without grading', () => {
  const { discussion, card } = require('../src/lessons/help/dialogue')
  const ask = discussion()
  for (const l of require('../src/lesson').slice(0, 18)) {
    const run = { id: l.id, mode: 'Guided', started: 1 }
    const d = model(run, {}, true).discussion
    assert.ok(d)
    const first = ask(d)
    const wrong = first.choices.find((x) => x !== first.answer)
    assert.ok(ask(d, wrong).probe)
    assert.equal(ask(d).feedback, undefined)
    assert.match(ask(d, wrong).feedback, /./)
    const second = ask(d, 'next')
    assert.notEqual(second.prompt, first.prompt)
    assert.equal(second.probe, '')
    assert.equal(ask(d, second.answer).more, false)
    assert.deepEqual(ask(d, 'again'), card(l.id))
    assert.ok(ask(d, 'tell').feedback.includes(first.why))
    assert.equal(
      model({ ...run, mode: 'Challenge' }, {}, true).discussion,
      undefined,
    )
    assert.equal(
      model({ ...run, reduced: true }, {}, true).discussion,
      undefined,
    )
  }
})
test('later lessons invite reflection without scoring a free response', () => {
  const ask = require('../src/lessons/help/dialogue').discussion()
  for (const l of require('../src/lesson').slice(18)) {
    const d = model({ id: l.id, mode: 'Guided' }, {}, true).discussion
    assert.match(ask(d).prompt, /\?$/)
    assert.deepEqual(ask(d).choices, [])
    const result = ask(d, 'tell')
    assert.ok(result.feedback.includes(l.concept))
    assert.doesNotMatch(result.feedback, /undefined/)
  }
})
test('sidebar keeps the discussion through editor refreshes and rejects stale answers', () => {
  let provider, receive, shown
  const update = require('../src/instructor').register(
    {
      window: {
        registerWebviewViewProvider: (_, p) => {
          provider = p
        },
      },
    },
    { subscriptions: [] },
  )
  provider.resolveWebviewView({
    visible: true,
    onDidChangeVisibility() {},
    onDidDispose() {},
    webview: {
      onDidReceiveMessage(fn) {
        receive = fn
      },
      postMessage(value) {
        shown = value
      },
    },
  })
  const run = { id: 'bill', mode: 'Guided', started: 1 }
  update(model(run, {}, true))
  const discussion = shown.discussion.key
  receive({ discussion, answer: 'Item count' })
  update(model(run, {}, true, 'Edited'))
  assert.match(shown.card.probe, /stays the same/)
  receive({ discussion, answer: 'Delivery fee' })
  assert.match(shown.card.feedback, /constant/)
  receive({ discussion, answer: 'next' })
  assert.match(shown.card.prompt, /fee = 2/)
  update(model({ ...run, started: 2 }, {}, true))
  receive({ discussion, answer: 'tell' })
  assert.equal(shown.card.feedback, undefined)
})
test('Run stays first during placement and has a Go editor button', () => {
  const m = model(
    { id: 'bill', mode: 'Guided' },
    {},
    true,
    '',
    0,
    false,
    undefined,
    undefined,
    undefined,
    undefined,
    { placement: true },
  )
  assert.equal(m.actions[0], 'check')
  const { commands, menus } = require('../package.json').contributes
  assert.equal(
    commands.find((c) => c.command === 'goDrill.check').icon,
    '$(play)',
  )
  assert.ok(
    menus['editor/title'].some(
      (c) =>
        c.command === 'goDrill.check' &&
        c.when === 'editorLangId == go' &&
        c.group.startsWith('navigation'),
    ),
  )
})
test('keep the prompt through errors and only enable submission for a passing run', () => {
  const lessons = require('../src/lesson')
  const { starter } = require('../src/course')
  const visuals = require('../src/lessons/help/visuals')
  for (const lesson of lessons) {
    const m = model({ ...guided, id: lesson.id }, {}, true, 'Syntax error', 3)
    assert.equal(m.task, lesson.task)
    assert.deepEqual(m.actions.slice(0, 2), ['check', 'submit'])
    assert.equal(m.pass, undefined)
    assert.ok(visuals.scenes[visuals.topics[m.scene]]?.length >= 3, lesson.id)
    assert.doesNotMatch(
      starter(lesson),
      /Run and Check|Open Lesson Terminal|go run main.go|go test -v/,
    )
  }
  assert.match(
    visuals.scenes[visuals.topics[visuals.preferred('mean')]].join(' '),
    /3\.5/,
  )
})
test('return to an assessment without offering study tools in an unrelated editor', () => {
  for (const assessment of ['interview', 'code', 'practical']) {
    const view = model(
      { id: assessment === 'interview' ? 'nearby' : 'mean', assessment },
      {},
      false,
    )
    assert.deepEqual(view.actions, [
      'return',
      assessment === 'interview' ? 'endInterview' : 'mastery',
    ])
  }
})

test('show a matching Go example on each passed exercise, and keep assessments independent', () => {
  const passed = (session) =>
    model(
      session,
      {},
      true,
      'All checks passed.',
      undefined,
      false,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      { review: 'OK' },
    )
  for (const lesson of require('../src/lesson')) {
    const session = { id: lesson.id, mode: 'Guided' }
    assert.equal(model(session, {}, true).reference, undefined)
    const m = passed(session)
    assert.ok(m.reference.code.includes('func '), lesson.id)
    assert.ok(m.reference.why, lesson.id)
    assert.ok(m.actions.includes('compare'))
    const exam = passed({ ...session, assessment: 'code', mode: 'Challenge' })
    assert.equal(exam.reference, undefined)
    assert.ok(!exam.actions.includes('compare'))
  }
  const reference = (id, overrides = {}) =>
    passed({ id, mode: 'Guided', ...overrides }).reference
  assert.match(reference('clone').code, /slices.Clone/)
  assert.match(reference('letters').code, /utf8.RuneCountInString/)
  assert.match(reference('count').code, /for _, word := range words/)
  assert.match(reference('count').why, /zero/)
  assert.match(
    reference('count', { review: true, mode: 'Challenge', reviewVersion: 2 })
      .code,
    /func repeats/,
  )
  assert.match(
    reference('filter', { review: true, mode: 'Challenge', reviewVersion: 2 })
      .code,
    /func nonempty/,
  )
})

test('trace hints find learner frames and distinguish blocked goroutines', () => {
  const { explain } = require('../src/lessons/help/explain')
  const raw =
    'panic: runtime error: index out of range\n/usr/local/go/src/runtime/panic.go:2\n/work/main.go:3 +0x42'
  assert.equal(location(raw, { lineCount: 4 }), 3)
  assert.match(explain(raw).fix, /main.go:3/)
  assert.match(
    explain('fatal error: all goroutines are asleep - deadlock!').fix,
    /wait reason/,
  )
  assert.equal(
    explain('cannot assign to s[0] (strings are immutable)').title,
    'Strings are immutable',
  )
})
