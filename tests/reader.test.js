const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const lessons = require('../src/lesson')
const bank = require('../src/lessons/catalog/exam')
const cards = require('../src/lessons/learning/prediction-cards')

function reader() {
  const template = fs.readFileSync(
    require.resolve('../playground/template.html'),
    'utf8',
  )
  const elements = {}
  const make = () => ({
    value: '',
    style: {},
    children: [],
    hidden: false,
    replaceChildren(...items) {
      this.children = items
    },
    append(...items) {
      this.children.push(...items)
    },
    setAttribute() {},
    focus() {},
    add(o) {
      this.value = o.value
    },
  })
  for (const [, id] of template.matchAll(/ id="([^"]+)"/g))
    elements[id] = make()
  const data = {
    lessons: lessons.map((l) => ({
      ...l,
      browser: true,
      scene: 0,
      quiz: bank[l.id],
      practice: require('../src/lessons/views/workbench').exercise(l),
      recommended: require('../src/lessons/help/coaching').reference(l),
      help: require('../src/lessons/views/workbench').guide(l),
    })),
    terms: {},
    scenes: { demo: ['ok'] },
    cards,
  }
  const script = template
    .split('<script>')[1]
    .split('</script>')[0]
    .replace(
      '/*FEEDBACK*/',
      require('../src/lessons/views/workbench').feedback.toString(),
    )
    .replace('@@DATA@@', () => JSON.stringify(data))
    .replace('@@WASM@@', '""')
    .replace('@@WORKER@@', '""')
  vm.runInNewContext(script, {
    document: { getElementById: (id) => elements[id], createElement: make },
    Option: class {
      constructor(v) {
        this.value = v
      }
    },
    clearTimeout() {},
    setTimeout() {},
    URL,
    Blob,
    Worker: class {
      postMessage() {
        elements.replyToRun = this.onmessage
      }
      terminate() {}
    },
  })
  return elements
}
test('practice recall and edge cases, mark for review and preserve edited drafts across lessons', () => {
  const el = reader()
  el.source.value = 'my work'
  el.source.oninput()
  el.reply.value = 'wrong'
  el.checkAnswer.onclick()
  assert.match(el.feedback.textContent, /again/i)
  el.reply.value = 'main'
  el.checkAnswer.onclick()
  assert.match(el.feedback.textContent, /correct/i)
  el.edge.onclick()
  assert.equal(el.question.textContent, bank.hello.edge)
  el.reply.value = '0'
  el.checkAnswer.onclick()
  assert.match(el.quizScore.textContent, /2 of 150/)
  el.pin.onclick()
  el.next.onclick()
  el.onlyPinned.checked = true
  el.onlyPinned.onchange()
  assert.equal(el.list.children.length, 1)
  el.list.children[0].onclick()
  assert.equal(el.source.value, 'my work')
  el.answer.onclick()
  assert.equal(el.explanation.hidden, false)
})
test('output practice locks a choice and explains it before continuing', () => {
  const el = reader()
  const buttons = el.options.children
  assert.equal(buttons.length, 3)
  buttons.find((b) => b.textContent === cards[0].answer).onclick()
  assert.match(el.reason.textContent, /Correct/)
  assert.ok(buttons.every((b) => b.disabled))
  el.more.onclick()
  assert.equal(el.snippet.textContent, cards[1].code)
  assert.equal(el.reason.textContent, '')
})
test('show the corrected function only after choosing a counterexample and link to the lesson', () => {
  const el = reader()
  el.bugs.onclick()
  const c = cards.find((c) => c.reference)
  assert.equal(el.repair.hidden, true)
  el.options.children.find((b) => b.textContent === c.answer).onclick()
  assert.equal(el.repair.textContent, c.reference)
  assert.equal(el.repair.hidden, false)
  el.related.onclick()
  assert.equal(el.title.textContent, lessons.lookup(c.lesson).title)
})
test('switch between examples and starters without losing either draft, and hide the answer on navigation', () => {
  const el = reader()
  el.source.value = 'custom example'
  el.source.oninput()
  el.practiceMode.onclick()
  assert.match(el.source.value, /TODO/)
  assert.equal(el.target.hidden, false)
  el.source.value = 'custom starter'
  el.source.oninput()
  el.exampleMode.onclick()
  assert.equal(el.source.value, 'custom example')
  el.practiceMode.onclick()
  assert.equal(el.source.value, 'custom starter')
  el.solution.open = true
  el.next.onclick()
  assert.equal(el.solution.open, false)
  assert.notEqual(el.source.value, 'custom starter')
})

test('show the recommended function only for a matching current starter run', () => {
  const el = reader()
  for (let i = 0; i < 12; i++) el.next.onclick()
  el.practiceMode.onclick()
  el.run.onclick()
  el.replyToRun({ data: 'wrong' })
  assert.ok(el.passed.hidden)
  const output = require('../src/lessons/views/workbench').exercise(
    lessons[12],
  ).output
  el.run.onclick()
  el.replyToRun({ data: output + '\n' })
  assert.equal(el.passed.hidden, false)
  assert.match(el.recommended.textContent, /freq\[word\]\+\+/)
  el.source.oninput()
  assert.ok(el.passed.hidden)
  el.run.onclick()
  el.next.onclick()
  el.replyToRun({ data: output })
  assert.ok(el.passed.hidden)
})
