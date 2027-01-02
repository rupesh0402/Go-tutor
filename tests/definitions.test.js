const test = require('node:test')
const assert = require('node:assert/strict')
const definitions = require('../src/definitions')
const lessons = require('../src/lesson')
const projects = require('../src/projects/catalog').catalog

test('validate lesson ID, teaching fields, checks and reference before registration', () => {
  const add = lessons.lookup('add')
  const check = (items) =>
    definitions.catalog([['basics.js', items]], definitions.lesson)
  assert.throws(() => check([add, add]), /basics.js \[add\] Duplicate/)
  for (const change of [
    { test: '' },
    { goal: '' },
    { hints: ['only'] },
    { signature: 'func bad()' },
    { repair: 'invalid' },
    { id: 'constructor' },
  ]) {
    assert.throws(() => check([{ ...add, ...change }]), /basics.js \[/)
  }
  assert.equal(check([add]).get('add'), add)
})
test('reject unsafe project paths and incomplete graders and solutions', () => {
  const item = projects[1]
  const check = (change) =>
    definitions.catalog(
      [['pipeline.js', [{ ...item, ...change }]]],
      definitions.project,
    )
  for (const change of [
    { sources: ['../out.go'] },
    { sources: ['a\\b.go'] },
    { sources: [item.test] },
    { solution: {} },
    { files: { ...item.files, 'grader_test.go': '' } },
  ]) {
    assert.throws(() => check(change), /pipeline.js \[pipeline\]/)
  }
})

test('every lesson has its example, answer, quiz and reading route', () => {
  const lessons = require('../src/lesson')
  const { examples } = require('../src/lessons/catalog/foundations')
  const answers = require('../src/lessons/catalog/answers')
  const quiz = require('../src/lessons/catalog/exam')
  const pages = require('../src/lessons/views/handbook').library()
  for (const l of lessons) {
    assert.ok(examples[l.id], l.id + ' example')
    assert.ok(l.repair || answers[l.id], l.id + ' answer')
    assert.ok(quiz[l.id], l.id + ' quiz')
    assert.ok(pages[l.id]?.topics?.length, l.id + ' reading route')
  }
})
