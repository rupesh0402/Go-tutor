const test = require('node:test')
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const deck = require('../src/lessons/learning/predictions')
const lessons = require('../src/lesson')
const { portable, format } = require('../src/lessons/learning/profiles')
const { initial } = require('../src/lessons/learning/mastery')

test('execute each prediction against Go and check every lesson link and option', (t) => {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'predict-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  assert.equal(new Set(deck.cards.map((c) => c.key)).size, 44)
  const outputs = deck.cards.filter((c) => !c.reference)
  const code = outputs
    .map((c) => {
      assert.ok(lessons.lookup(c.lesson), c.lesson)
      assert.equal(new Set(c.choices).size, 3)
      assert.ok(c.choices.includes(c.answer) && c.why)
      return 'func(){\n' + c.code + '\n}()\nfmt.Println()'
    })
    .join('\n')
  fs.writeFileSync(
    path.join(dir, 'main.go'),
    'package main\nimport "fmt"\nfunc main(){\n' + code + '\n}',
  )
  const out = execFileSync('go', ['run', 'main.go'], {
    cwd: dir,
    timeout: 60000,
    encoding: 'utf8',
  })
  assert.deepEqual(
    out.trim().split('\n'),
    outputs.map((c) => c.answer),
  )
})

test('prioritize misses and spaced review over unseen examples, never repeat within a set', () => {
  const s = {}
  const [a, b] = deck.cards
  deck.record(s, a, true, 100)
  deck.record(s, b, false, 100)
  const set = deck.plan(s, 100)
  assert.equal(set.length, 5)
  assert.equal(set[0], b)
  assert.ok(!set.includes(a))
  assert.equal(new Set(set).size, 5)
  assert.equal(deck.stats(s, 100).today, 2)
  deck.record(s, b, true, 100)
  assert.equal(deck.stats(s, 100).today, 2)
  assert.equal(deck.stats(s, 101).due, 2)
  deck.record(s, a, true, 101)
  assert.equal(deck.stats(s, 101).streak, 2)
  assert.equal(deck.stats(s, 102).streak, 2)
  assert.equal(deck.stats(s, 103).streak, 0)
  assert.equal(s.items[a.key].due, 104)
  assert.deepEqual(deck.plan(s, 101, 'missed'), [])
  assert.ok(deck.plan(s, 101, a.topic).every((c) => c.topic === a.topic))
})
test('export only bounded prediction counters, preserve old profiles and reject malformed entries', () => {
  const s = initial()
  const input = { format, history: {}, mastery: s }
  assert.equal(portable(input).mastery.predictions, undefined)
  const progress = (s.predictions = {})
  const c = deck.cards[0]
  deck.record(progress, c, false, 42)
  progress.items[c.key].source = 'private'
  const saved = portable(input).mastery.predictions
  assert.ok(!JSON.stringify(saved).includes('private'))
  assert.equal(deck.stats(saved, 42).due, 1)
  progress.items[c.key].level = 1000
  assert.throws(() => portable(input))
  progress.items = { bad: {} }
  assert.throws(() => portable(input))
})
test('do not record cancelled answers or commit results after a profile switch', async () => {
  const state = {}
  let calls = 0
  const ui = {
    showQuickPick: async (list) => list[0],
    showInformationMessage: async () => undefined,
  }
  await deck.play(
    ui,
    () => state,
    async () => calls++,
    () => true,
  )
  assert.equal(calls, 0)
  let current = true
  ui.showInformationMessage = async (_, options, answer) => {
    current = false
    return answer
  }
  await deck.play(
    ui,
    () => state,
    async () => calls++,
    () => current,
  )
  assert.equal(calls, 0)
})
test('review each buggy function with three inputs and verify exactly one counterexample in Go', (t) => {
  const reviews = deck.cards.filter((c) => c.reference)
  assert.equal(reviews.length, 8)
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'review-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const cases = reviews.map((c) => {
    assert.ok(c.prompt)
    const calls = c.choices.map(
      (arg) => 'fmt.Println(check(' + arg + ') != correct(' + arg + '))',
    )
    return '{\n' + c.code + '\n' + c.reference + '\n' + calls.join('\n') + '\n}'
  })
  fs.writeFileSync(
    path.join(dir, 'main.go'),
    'package main\nimport "fmt"\nfunc main(){\n' + cases.join('\n') + '\n}',
  )
  const out = execFileSync('go', ['run', 'main.go'], {
    cwd: dir,
    timeout: 60000,
    encoding: 'utf8',
  })
  assert.deepEqual(
    out.trim().split('\n'),
    reviews.flatMap((c) => c.choices.map((v) => String(c.answer === v))),
  )
})
test('finish a full set with topic selection and repeat without increasing spacing', async () => {
  let state
  const ui = {
    showQuickPick: async (list) => list.find((c) => c.topic === 'Find the bug'),
    showInformationMessage: async (_, options, ...actions) => {
      if (actions.length === 1) return actions[0]
      const card = deck.cards.find((c) => options.detail.includes(c.code))
      assert.ok(actions.includes(card.answer))
      return card.answer
    },
  }
  for (let n = 0; n < 2; n++)
    await deck.play(
      ui,
      () => state,
      async (s) => {
        state = s
      },
      () => true,
    )
  assert.equal(deck.stats(state).seen, 8)
  assert.ok(Object.values(state.items).every((r) => r.level === 1))
})
test('calendar dates survive month changes, cap spacing and avoid early promotion', () => {
  const s = {}
  const c = deck.cards[0]
  let d = deck.day(new Date(2026, 11, 31, 23, 59))
  assert.equal(d + 1, deck.day(new Date(2027, 0, 1, 0, 1)))
  for (const interval of [1, 3, 7, 14, 30, 30]) {
    deck.record(s, c, true, d)
    deck.record(s, c, true, d)
    assert.equal(s.items[c.key].due, d + interval)
    d += interval
  }
  assert.equal(s.items[c.key].level, 5)
})
