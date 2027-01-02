const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { go, lessons } = require('../src/engine')
const {
  practice,
  final,
  groups,
  extras,
  validate,
} = require('../src/lessons/learning/curriculum')
const {
  fixtures,
  program,
  suite,
  grade,
} = require('../src/lessons/learning/writing')
const { entries, answers, targets } = require('../src/content/catalog')

function workspace(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tutor-curriculum-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  fs.writeFileSync(
    path.join(dir, 'go.mod'),
    'module example.org/practice\n\ngo 1.23\n',
  )
  return dir
}

test('one folder per lesson, stable keys, complete teaching and grading cases', () => {
  assert.equal(groups.length, 75)
  assert.equal(new Set(entries.map((e) => e.folder)).size, lessons.length)
  assert.ok(
    practice.length + require('../src/content/basics').practice.length >= 1000,
  )
  assert.equal(final.length, lessons.length)
  for (const c of practice.filter((c) => c.task)) {
    const outputs = [0, 1, 4].map((i) => c.task.expected[i])
    assert.ok(new Set(outputs).size > 1, c.key + ' accepts a constant answer')
  }
  const cards = [...practice, ...final]
  assert.equal(new Set(cards.map((c) => c.key)).size, cards.length)
  for (const group of groups) {
    assert.ok(group.cards.length >= 12, group.id)
    assert.ok(targets[group.id]?.length)
    assert.ok(group.cards.every((c) => c.rule && c.question && c.tip))
    assert.ok(group.final.answer.trim())
  }
  const { practice: d, lesson } = entries[0]
  assert.throws(
    () => validate({ ...d, tasks: [d.tasks[0], d.tasks[0]] }, lesson),
    /Invalid/,
  )
  assert.throws(
    () => validate({ ...d, lesson: 'unknown' }, lesson),
    /Incomplete/,
  )
})

test('compile all reference functions and verify all writing, prediction and final inputs', async (t) => {
  const root = workspace(t)
  for (const c of practice.filter((c) => c.task)) {
    const dir = path.join(root, c.lesson, c.task.id)
    fs.mkdirSync(dir, { recursive: true })
    await fixtures(c, dir)
    fs.writeFileSync(path.join(dir, 'main.go'), program(c, true))
    fs.writeFileSync(
      path.join(dir, 'practice_test.go'),
      suite(c, [0, 1, 2, 3, 4]),
    )
  }
  await go(
    ['test', '-vet=off', '-p', '4', '-timeout=10s', './...'],
    root,
    '',
    240000,
  )
})

test('the writing grader accepts an alternative solution and catches a hardcoded sample', async () => {
  const c = practice.find((c) => c.key === 'add/product/write')
  await grade(c, 'package main\nfunc solve(a,b int)int{return b*a}')
  await assert.rejects(
    grade(c, 'package main\nfunc solve(a,b int)int{return 6}'),
    /want/,
  )
  await assert.rejects(grade(c, program(c)), /replace this line/)
})

test('run the later instructor examples against actual lesson solutions', async (t) => {
  const root = workspace(t)
  for (const l of lessons.slice(20)) {
    const dir = path.join(root, l.id)
    fs.mkdirSync(dir)
    const [input, expected, , statement] = targets[l.id][0]
    const source = l.repair || answers[l.id]
    fs.writeFileSync(
      path.join(dir, l.id === 'table' ? 'answer_test.go' : 'answer.go'),
      source,
    )
    let extra = ['client', 'mockstore', 'transaction'].includes(l.id)
      ? l.support
      : ''
    if (l.id === 'table') extra = 'func allowed(age int)bool{return age>=18}'
    if (l.id === 'client')
      extra +=
        '\nvar client=&http.Client{Transport:rt(func(*http.Request)(*http.Response,error){return &http.Response{StatusCode:200,Body:io.NopCloser(strings.NewReader(`{"name":"Ada"}`))},nil})}'
    const body =
      extra +
      '\nfunc Example(){\n' +
      (statement ? input : 'fmt.Println(' + input + ')') +
      '\n// Output: ' +
      expected +
      '\n}\n'
    const imports = [
      'fmt',
      'context',
      'strings',
      'errors',
      'net/http',
      'net/http/httptest',
      'io',
      'os',
      'bytes',
      'testing/fstest',
      'time',
      'database/sql',
      'log/slog',
    ].filter((p) => new RegExp('\\b' + p.split('/').pop() + '\\.').test(body))
    fs.writeFileSync(
      path.join(dir, 'example_test.go'),
      'package main\nimport (' +
        imports.map((p) => JSON.stringify(p)).join(';') +
        ')\n' +
        body,
    )
  }
  await go(['test', '-p', '4', '-timeout=8s', './...'], root, '', 140000)
})

const { session, empty } = require('../src/commands/basics')
test('a writing result belongs to the open exercise and counts only once', () => {
  const p = empty(),
    s = session(p, 'audit')
  s.handle({ action: 'concept', value: 'audit' })
  s.handle({ action: 'next' })
  const draft = s.editorTask()
  assert.match(draft.start, /func solve/)
  assert.equal(s.view().kind, 'Write Go')
  assert.ok(!JSON.stringify(s.view()).includes('return len('))
  assert.ok(draft.report(false))
  assert.equal(p.review.length, 1)
  s.handle({ action: 'menu' })
  assert.equal(draft.report(true), false)
  s.handle({ action: 'review' })
  const retry = s.editorTask()
  assert.ok(retry.report(true))
  assert.equal(retry.report(true), false)
  assert.deepEqual(p.review, [])
  assert.equal(p.solved.length, 1)
  s.handle({ action: 'next' })
  assert.equal(s.view().courseCount, 1)
})

test('old progress resumes a separate course test and queues misses after scoring', () => {
  let p = { solved: [], review: [], results: [true] }
  let s = session(p)
  s.handle({ action: 'final' })
  assert.equal(s.view().tip, undefined)
  s.handle({ action: 'answer', value: 'definitely incorrect' })
  assert.deepEqual(p.review, [])
  p = structuredClone(p)
  s = session(p)
  s.handle({ action: 'final' })
  assert.equal(s.view().index, 2)
  for (const q of final.slice(1))
    s.handle({ action: 'answer', value: q.answer })
  assert.equal(s.view().finalScore, 74)
  assert.deepEqual(p.review, [final[0].key])
  assert.deepEqual(p.results, [true])
  assert.equal(s.view().courseCount, 0)
})

test('optional packs cover the remaining index entries without shifting test positions', () => {
  assert.deepEqual(
    extras.map((g) => g.index),
    [
      8, 13, 22, 23, 25, 32, 38, 39, 45, 53, 54, 56, 59, 60, 63, 64, 68, 69, 70,
      71, 75, 76, 80, 82, 83, 84, 85,
    ],
  )
  assert.deepEqual(
    final.map((q) => q.lesson),
    lessons.map((l) => l.id),
  )
  const p = empty(),
    s = session(p, 'hello')
  for (const g of extras) {
    assert.ok(lessons.lookup(g.anchor))
    assert.equal(g.cards.filter((c) => c.task).length, 5)
    assert.equal(g.cards.length, 12)
    assert.ok(g.cards.every((c) => c.rule && c.tip && c.question))
    s.handle({ action: 'concept', value: g.id })
    assert.equal(s.view().title, g.title)
    s.handle({ action: 'answer', value: g.cards[0].answer.split('/')[0] })
    s.handle({ action: 'next' })
    assert.ok(s.editorTask().start.includes('func solve('))
    s.handle({ action: 'menu' })
  }
  assert.equal(s.view().courseCount, 27)
  assert.equal(s.view().courseTotal, 1324)
})

test('Guided overview separates passed projects, topic completion and both tests', () => {
  const { overview } = require('../src/commands/basics')
  const [a, b] = require('../src/projects/project').catalog
  const p = empty()
  p.solved = [
    ...extras[0].cards.map((c) => c.key),
    extras[0].cards[0].key,
    'unknown',
  ]
  p.results = [true, false]
  p.final = final.map((_, i) => i > 0)
  const info = overview(p, {
    [a.id]: { independent: true, practice: true },
    [b.id]: { practice: true },
  })
  assert.equal(info.projects, 2)
  assert.equal(info.projectTotal, 15)
  assert.equal(info.completed, 1)
  assert.equal(info.topics, 102)
  assert.equal(info.solved, 12)
  assert.equal(info.total, 1324)
  assert.deepEqual(info.foundations, {
    answered: 2,
    total: 50,
    score: undefined,
  })
  assert.equal(info.course.score, 74)
  assert.equal(
    final.find((c) => c.lesson === 'blocked').key,
    'blocked/fill/final',
  )
})
