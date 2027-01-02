const test = require('node:test')
const assert = require('node:assert/strict')
const { Script } = require('node:vm')
const { model } = require('../src/instructor')
const { inspect, guidance, lessons } = require('../src/engine')
const { run } = require('../src/lessons/views/experiment')
const book = require('../src/lessons/views/handbook')
const topics = require('../src/lessons/help/chapters')
const sheets = require('../src/content/cheatsheet')
const questions = require('../src/content/interview-practice')
const bugs = require('../src/content/bugs')

test('every guided exercise and practice project has a reading route', () => {
  const entries = book.library()
  const projects = [
    ...require('../src/projects/catalog').catalog,
    ...require('../src/projects/portfolio').chapters,
    ...require('../src/projects/tickets'),
  ]
  assert.equal(
    Object.keys(entries).length,
    lessons.length +
      projects.length +
      topics.length +
      sheets.length +
      questions.length +
      bugs.length,
  )
  for (const l of [...lessons, ...projects]) {
    const item = entries[l.id]
    assert.ok(item?.topics.length && item.task, l.id)
    for (const id of item.topics) assert.ok(entries[id]?.program, id)
  }
  for (const l of lessons) {
    assert.equal(model({ id: l.id, mode: 'Guided' }, {}, true).book, l.id)
    assert.equal(
      model({ id: l.id, mode: 'Challenge' }, {}, true).book,
      undefined,
    )
  }
  assert.equal(entries.count.topics[0], 'maps')
  assert.equal(entries.filter.topics[0], 'append')
  assert.ok(entries.miniexpenses.topics.includes('maps'))
  assert.ok(entries.miniintro.topics.includes('functions'))
  assert.match(book.html('count'), /Content-Security-Policy/)
  new Script(
    book
      .html('count')
      .split(/<script[^>]*>/)[1]
      .split('</script>')[0],
  )
})
test('a learner declaring a nil map, shadowing the input and omitting a return gets concrete guidance', async () => {
  let src =
    'package main\nfunc counts(words []string) map[string]int {\n var mp map[string]int;\n for _, words := range words {\n }\n}'
  const hint = async () => guidance('count', src, await inspect(src))
  assert.match(await hint(), /make\(map\[string\]int\)/)
  src = src.replace('var mp map[string]int', 'mp := make(map[string]int)')
  assert.match(await hint(), /word := range words/)
  src = src
    .replace('_, words', '_, word')
    .replace('{\n }', '{\n mp[word]++\n }')
  assert.match(await hint(), /return/)
  src = src.replace(' }\n}', ' }\n return mp\n}')
  assert.match(await hint(), /Ready to run/)
})
for (const page of topics)
  test('Go primer · ' + page.title, async () => {
    assert.ok(
      page.calls.length >= 3 &&
        page.steps.length >= 2 &&
        page.question &&
        page.answer,
    )
    assert.equal((await run(page.program)).trim(), page.output)
  })
for (const page of sheets)
  test(page.title, async () => {
    assert.ok(page.rows.length >= 5 && page.trap)
    assert.equal((await run(page.program)).trim(), page.output)
  })
test('lessons link to quick references and the 18th offers a recap', () => {
  const entries = book.library()
  for (const l of lessons)
    for (const id of entries[l.id].refs) assert.ok(entries[id]?.rows, l.id)
  assert.deepEqual(entries.count.refs.includes('cheat-maps'), true)
  assert.equal(entries[lessons[17].id].recap, true)
  assert.equal(lessons.filter((l) => entries[l.id].recap).length, 1)
})
for (const q of questions)
  test('Interview · ' + q.title, async () => {
    assert.equal((await run(q.program)).trim(), q.output)
  })
test('a map write still needs initialization after adding return, but assignment first is valid', async () => {
  const code =
    'package main\nfunc counts(words []string)map[string]int{var m map[string]int; for _,word:=range words {m[word]++}; return m}'
  assert.match(guidance('count', code, await inspect(code)), /make\(map/)
  const valid = code.replace('for _,', 'm=map[string]int{}; for _,')
  assert.match(guidance('count', valid, await inspect(valid)), /Ready to run/)
})
function openGuide({ localStorage, editor } = {}) {
  const make = () => ({
    children: [],
    append(child) {
      this.children.push(child)
    },
    replaceChildren() {
      this.children = []
    },
    focus() {},
    setAttribute() {},
    value: '',
  })
  const elements = {}
  const find = (id) => (elements[id] ??= make())
  const document = { createElement: make, getElementById: find }
  new Script(
    book
      .html()
      .split(/<script[^>]*>/)[1]
      .split('</script>')[0],
  ).runInNewContext({
    document,
    localStorage,
    window: { scrollTo() {}, acquireVsCodeApi: () => editor },
    location: { hash: '#count' },
  })
  const visible = () =>
    find('reading')
      .children.map((c) => c.textContent || '')
      .join('\n')
  return { find, visible }
}
test('open the requested lesson, search for an operation, navigate and return', () => {
  const { find, visible } = openGuide()
  assert.match(visible(), /13 · Maps/)
  assert.match(visible(), /stock := make/)
  find('search').value = 'append'
  find('search').oninput()
  find('results')
    .children.find((el) => el.textContent === 'How append grows a slice')
    .onclick()
  assert.match(visible(), /bag = append/)
  find('back').onclick()
  assert.match(visible(), /13 · Maps/)
  find('first').onclick()
  assert.match(visible(), /Your first Go file/)
  find('search').value = ''
  find('search').oninput()
  for (const button of [...find('results').children].filter(
    (el) => el.onclick,
  )) {
    button.onclick()
    assert.ok(visible().includes(button.textContent))
    assert.doesNotMatch(visible(), /undefined|\[object Object\]/)
  }
})

test('guide counts saved questions, links to reviews and keeps marks across reloads', () => {
  const saved = Object.fromEntries(
    questions.slice(0, 5).map(({ id }) => [id, { solved: true }]),
  )
  saved.obsolete = { solved: true, later: true }
  saved['bug-nilmap'] = { later: true }
  let json = JSON.stringify(saved)
  const localStorage = {
    getItem(key) {
      assert.equal(key, 'go-guide-progress')
      return json
    },
    setItem(key, value) {
      assert.equal(key, 'go-guide-progress')
      json = value
    },
  }
  const { find, visible } = openGuide({ localStorage })
  assert.equal(find('solved').textContent, '5 of 25 solved')
  assert.equal(find('review-count').textContent, 'Review later (1)')
  find('review-list').children[0].onclick()
  assert.match(visible(), /npm run practice -- bug-nilmap/)
  const [solved, later] = find('reading')
    .children.filter((c) => c.className === 'mark')
    .map((m) => m.children[0])
  assert.equal(later.checked, true)
  solved.checked = true
  solved.onchange()
  assert.equal(find('solved').textContent, '6 of 25 solved')
  later.checked = false
  later.onchange()
  assert.equal(find('review-count').textContent, 'Review later (0)')
  const reloaded = openGuide({ localStorage }).find
  assert.equal(reloaded('solved').textContent, '6 of 25 solved')
  assert.equal(reloaded('review-count').textContent, 'Review later (0)')
})
test('guide sends the selected practice ID in VS Code and works without storage', () => {
  const messages = []
  const { find } = openGuide({
    editor: { postMessage: (message) => messages.push(message) },
  })
  find('interview').onclick()
  const page = find('reading').children
  page.find((el) => el.textContent === 'Practice this').onclick()
  assert.equal(messages[0].type, 'practice')
  assert.equal(messages[0].id, 'iv-evenodd')
  const box = page.find((el) => el.className === 'mark').children[0]
  box.checked = true
  box.onchange()
  find('first').onclick()
  assert.equal(find('solved').textContent, '1 of 25 solved')
  assert.equal(find('storage-note').hidden, false)
})
