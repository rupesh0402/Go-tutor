const test = require('node:test')
const assert = require('node:assert/strict')
const {
  miss,
  review,
  question,
  schedule,
  due,
} = require('../src/lessons/learning/adaptive')
const { lessons, check } = require('../src/engine')
const { starter } = require('../src/course')
const { model } = require('../src/instructor')
const clone = lessons.lookup('clone')
test('same submitted error escalates from question to clue to example', () => {
  const run = { id: 'clone', mode: 'Guided' },
    row = {}
  const fail = () =>
    miss(run, row, clone, 'coach_test.go:4: The copy still shares storage')
  assert.match(fail(), /\?$/)
  assert.equal(run.needsReview, undefined)
  assert.match(fail(), /backing array/)
  assert.equal(run.needsReview, true)
  assert.match(fail(), /append/)
  assert.equal(row.mistakes.alias, 3)
  assert.equal(question(clone)[1], '9')
})
test('different mistakes and toolchain errors do not trigger review', () => {
  const run = { mode: 'Guided' },
    row = {}
  for (const message of [
    'syntax error',
    '--- FAIL: TestCoach',
    'panic: index out of range',
    'spawn go ENOENT',
    'Time limit exceeded',
  ])
    miss(run, row, clone, message)
  assert.deepEqual(row.mistakes, { syntax: 1, behavior: 1, bounds: 1 })
  assert.ok(!run.needsReview)
})
test('queue survives serialization, waits for another lesson and clears after review', () => {
  const h = { clone: { passes: 1 } }
  schedule(h, lessons.all, { id: 'clone', needsReview: true })
  assert.equal(due(h, lessons), undefined)
  h.invoice = { passes: 1 }
  const restored = JSON.parse(JSON.stringify(h))
  assert.equal(due(restored, lessons.all).id, 'clone')
  schedule(restored, lessons, { id: 'clone', review: true })
  assert.equal(due(restored, lessons), undefined)
  assert.equal(restored.clone.reviews, 1)
})
test('review task is visible without guidance or examples', () => {
  const l = review(clone)
  assert.doesNotMatch(starter(l), /Example|copy\(dst/)
  const m = model(
    { id: 'clone', review: true, mode: 'Challenge' },
    {},
    true,
    l.task,
  )
  assert.match(m.task, /reversed/)
  assert.equal(m.example, undefined)
  assert.ok(!m.actions.includes('help'))
  const r = model(
    { id: 'clone', mode: 'Guided', reduced: true },
    {},
    true,
    clone.task,
  )
  assert.equal(r.example, undefined)
  assert.ok(r.actions.includes('help'))
})
test('an equivalent reversed copy passes, a shared slice fails', async () => {
  await check(
    'clone',
    'package main\nimport "slices"\nfunc reversed(src []int)[]int{b:=slices.Clone(src);slices.Reverse(b);return b}',
    true,
  )
  await assert.rejects(
    check(
      'clone',
      'package main\nfunc reversed(src []int)[]int{return src}',
      true,
    ),
    /FAIL/,
  )
})
for (const [id, answer] of Object.entries({
  add: 'func difference(a,b int)int{return a-b}',
  mean: 'func half(n int)float64{return float64(n)*0.5}',
  even: 'func odd(n int)bool{return n%2!=0}',
  count:
    'func repeats(s []string)int{m:=map[string]int{}; n:=0;for _,w:=range s{m[w]++;if m[w]==2{n++}};return n}',
  bump: 'func reset(p *int){if p!=nil{*p=0}}',
}))
  test('independent variant ' + id, () =>
    check(id, 'package main\n' + answer, true),
  )
