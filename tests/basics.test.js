const test = require('node:test')
const assert = require('node:assert/strict')
const lessons = require('../src/lesson')
const { run } = require('../src/lessons/views/experiment')
const { check } = require('../src/engine')
const { practice, test: exam, sets } = require('../src/content/basics')
const targets = require('../src/content/targets')
const answers = require('../src/lessons/catalog/answers')
const { empty, session } = require('../src/commands/basics')

test('execute every basics card and check its intended output with Go', async () => {
  const all = [...practice, ...exam]
  assert.equal(sets.length, 10)
  assert.equal(new Set(all.map((c) => c.key)).size, 150)
  assert.equal(
    new Set(all.map((c) => c.question + (c.choices ? c.output : ''))).size,
    150,
  )
  for (const s of sets) {
    assert.equal(practice.filter((c) => c.set === s.id).length, 10)
    assert.equal(exam.filter((c) => c.set === s.id).length, 5)
  }
  const helpers = [...new Set(all.map((c) => c.helper))]
  const functions = all.map((c, i) => {
    if (c.choices) {
      assert.equal(c.choices.length, 3)
      assert.equal(new Set(c.choices).size, 3)
      assert.ok(c.choices.includes(c.answer))
      assert.equal(c.question.replace('___', c.answer), c.code)
    } else assert.equal(c.answer, c.output)
    return 'func task' + i + '(){\n' + c.code + '\n}'
  })
  const source = [
    'package main',
    'import ("fmt";"strings")',
    ...helpers,
    ...functions,
    'func main(){',
    ...all.map((_, i) => 'task' + i + '();fmt.Println()'),
    '}',
  ].join('\n')
  assert.deepEqual(
    (await run(source)).trimEnd().split('\n'),
    all.map((c) => c.output),
  )
})

test('all first twenty lessons show verified expected output in guided mode only', async () => {
  const { model } = require('../src/instructor')
  for (const l of lessons.slice(0, 20)) {
    const cases = targets[l.id]
    assert.ok(cases?.length, l.id)
    assert.equal(model({ id: l.id, mode: 'Guided' }, {}, true).targets, cases)
    assert.equal(
      model({ id: l.id, mode: 'Challenge' }, {}, true).targets,
      undefined,
    )
    const base = answers[l.id].replace('func main()', 'func demoMain()')
    const source =
      base.replace(
        'package main',
        'package main' + (base.includes('"fmt"') ? '' : '\nimport "fmt"'),
      ) +
      '\nfunc main(){\n' +
      cases
        .map(([input, , , statement]) =>
          l.id === 'hello'
            ? 'demoMain()'
            : statement
              ? input
              : 'fmt.Println(' + input + ')',
        )
        .join('\n') +
      '\n}'
    assert.equal(
      (await run(source)).trimEnd(),
      cases.map((c) => c[1]).join('\n'),
      l.id,
    )
  }
})

test('audit explains its own two results and grades unseen keys and whitespace', async () => {
  const l = lessons.lookup('audit')
  const message = './main.go:10:1: missing return'
  const d = require('../src/lessons/help/explain').explain(message, '', l, 3)
  assert.match(d.example, /return counts, bad/)
  assert.match(
    require('../src/lessons/learning/adaptive').diagnose(message, l).steps[2],
    /return counts, bad/,
  )
  await check(l.id, answers.audit)
  await assert.rejects(
    check(
      l.id,
      answers.audit.replace(
        'make(map[string]int)',
        'map[string]int{"WARN":0, "INFO":0, "ERROR":0}',
      ),
    ),
    /rejected/,
  )
})

test('practice retries, skips, mixed test resume and missed question review', () => {
  const p = empty()
  const start = session(p, 'audit')
  start.handle({ action: 'set', value: 'values' })
  start.handle({ action: 'answer', value: '999' })
  assert.ok(start.view().feedback.why)
  assert.equal(p.review.length, 1)
  start.handle({ action: 'retry' })
  start.handle({ action: 'answer', value: practice[0].answer })
  assert.equal(p.review.length, 0)
  assert.equal(p.solved.length, 1)
  start.handle({ action: 'next' })
  start.handle({ action: 'next' })
  assert.equal(p.solved.length, 1)
  start.handle({ action: 'menu' })
  start.handle({ action: 'test' })
  start.handle({ action: 'answer', value: '999' })
  assert.equal(p.review.length, 0)
  const saved = structuredClone(p)
  const resumed = session(saved)
  resumed.handle({ action: 'test' })
  assert.equal(resumed.view().index, 2)
  for (const c of exam.slice(1)) {
    assert.equal(resumed.view().rule, undefined)
    assert.equal(resumed.view().feedback, undefined)
    assert.equal(resumed.view().question, c.question)
    resumed.handle({ action: 'answer', value: c.answer })
  }
  assert.equal(resumed.view().score, 49)
  assert.equal(resumed.view().sets[0].score, 4)
  assert.equal(saved.review.length, 1)
  resumed.handle({ action: 'review' })
  resumed.handle({ action: 'answer', value: exam[0].answer })
  assert.equal(saved.review.length, 0)
  assert.equal(saved.solved.length, 1)
  resumed.handle({ action: 'menu' })
  assert.equal(resumed.view().score, 49)
})

test('open editable Go practice and the audit scaffold without changing a lesson', async () => {
  const { starter, scratch } = require('../src/content/basics-scratch')
  const l = lessons.lookup('audit')
  const prompt = starter(l.signature)
  assert.notEqual((await run(prompt.start)).trim(), prompt.output)
  const fixed = prompt.start
    .replace('// TODO 1.', 'bad++ //')
    .replace('level := fields[0]', 'level := strings.ToUpper(fields[0])')
    .replace('// TODO 3.', 'counts[level]++ //')
    .replace('// TODO 4.', 'bad++ //')
  assert.equal((await run(fixed)).trim(), prompt.output)
  for (const c of [...practice, ...exam]) {
    assert.ok(c.tip && c.why)
    const draft = scratch(c)
    assert.equal(draft.start.replace('___', c.answer), scratch(c, true).start)
    assert.equal(
      draft.start.includes('"strings"'),
      scratch(c, true).start.includes('strings.'),
    )
  }
  const state = session(empty())
  state.handle({ action: 'set', value: 'case' })
  assert.ok(state.editorTask().start.includes('import "strings"'))
  state.handle({ action: 'menu' })
  state.handle({ action: 'test' })
  assert.equal(state.editorTask(), undefined)
  assert.equal(state.view().tip, undefined)
})

test('the webview handles typed answers, fill-in choices and review navigation', () => {
  const { Script } = require('node:vm')
  const run = session(empty(), 'audit')
  const html = require('../src/lessons/views/basics')()
  const elements = []
  const createElement = (tag) => {
    const el = {
      tag,
      append() {},
      focus() {},
      setAttribute() {},
      replaceChildren() {
        if (tag === 'main') elements.length = 0
      },
    }
    elements.push(el)
    return el
  }
  const root = createElement('main')
  const find = (label) => elements.find((el) => el.textContent === label)
  let render
  new Script(
    html.split(/<script[^>]*>/)[1].split('</script>')[0],
  ).runInNewContext({
    document: { querySelector: () => root, createElement },
    window: {
      addEventListener: (_, fn) => {
        render = fn
      },
      scrollTo() {},
    },
    acquireVsCodeApi: () => ({
      postMessage(msg) {
        run.handle(msg)
        render({ data: run.view() })
      },
    }),
  })
  assert.ok(find('Write audit with prompts'))
  find('1 · Variables and counters').onclick()
  elements.find((e) => e.tag === 'input').value = '3'
  elements.find((e) => e.tag === 'form').onsubmit({ preventDefault() {} })
  assert.ok(find('Correct'))
  find('Next').onclick()
  find('x--').onclick()
  assert.ok(find('Added to review'))
  find('All steps').onclick()
  find('Review missed questions · 1').onclick()
  find('x++').onclick()
  find('Finish').onclick()
  assert.ok(find('2 of 100 solved · 0 to review'))
  assert.ok(find('2 of 1324 solved across the course'))
  assert.ok(find('Go by Example · 27 extra topics'))
  find('Fixed arrays').onclick()
  assert.ok(find('Does array length affect its type?'))
  find('All steps').onclick()
  find('20 · Log classification').onclick()
  elements.find((e) => e.tag === 'input').value = 'strings.Fields'
  elements.find((e) => e.tag === 'form').onsubmit({ preventDefault() {} })
  find('Next').onclick()
  assert.ok(find('Write in Go editor'))
  find('Show a solution').onclick()
  assert.ok(find('Worked example · no points'))
  find('Skip for now').onclick()
  assert.ok(find('What does this print?'))
})
