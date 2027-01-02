const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const folder = path.join(__dirname, '..', 'src', 'content', 'topics')

for (const { name: file } of require('../src/content/topics').topics)
  test('topic lesson programs print what they claim · ' + file, () => {
    const text = fs.readFileSync(
      path.join(folder, file, 'reference.md'),
      'utf8',
    )
    const blocks = [...text.matchAll(/```(\w+)\n([\s\S]*?)```/g)]
    let checked = 0
    blocks.forEach(([, language, body], i) => {
      if (language !== 'go' || !body.startsWith('package main')) return
      assert.equal(blocks[i + 1]?.[1], 'text', 'show the expected output')
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'topic-'))
      try {
        fs.writeFileSync(path.join(dir, 'main.go'), body)
        const out = execFileSync('go', ['run', 'main.go'], { cwd: dir })
        assert.equal(String(out).trimEnd(), blocks[i + 1][2].trimEnd())
        checked++
      } finally {
        fs.rmSync(dir, { recursive: true, force: true })
      }
    })
    assert.ok(checked > 0)
  })

test('a topic lesson opens once, and a failure never blocks', async () => {
  const saved = {}
  let opened = 0
  let fail = true
  const show = require('../src/commands/topic')({
    vscode: {
      ViewColumn: { Beside: -2 },
      Uri: { file: (f) => f },
      commands: {
        executeCommand: async (_, file) => {
          if (fail) throw new Error('no preview')
          assert.ok(fs.existsSync(file))
          opened++
        },
      },
    },
    ui: {},
    command: () => {},
    store: {
      get: (key, fallback) => saved[key] ?? fallback,
      update: async (key, value) => (saved[key] = value),
    },
    log: { appendLine: () => {} },
    state: {},
  })
  await show('letters')
  fail = false
  await show('letters')
  await show('audit')
  await show('hello')
  assert.equal(opened, 1)
})

const { run } = require('../src/lessons/views/experiment')
const strings = fs.readFileSync(
  path.join(folder, 'strings', 'reference.md'),
  'utf8',
)
const programs = [...strings.matchAll(/```go\n([\s\S]*?)```/g)].map((m) => m[1])

test('the prediction and learner edits work in the actual scratch runner', async () => {
  for (const [word, counts, positions] of [
    ['Go界', '5\n3', '0 G\n1 o\n2 界'],
    ['hello', '5\n5', '0 h\n1 e\n2 l\n3 l\n4 o'],
    ['aé🐹', '7\n3', '0 a\n1 é\n3 🐹'],
    ['', '0\n0', ''],
    ['👍🏽', '8\n2', '0 👍\n4 🏽'],
  ]) {
    for (const [i, expected] of [counts, positions].entries())
      assert.equal(
        (await run(programs[i].replace('héllo', word))).trim(),
        expected,
      )
  }
  assert.match(await run(programs[3].replace('"42"', '"4x"')), /invalid syntax/)
  assert.equal(
    (await run(programs[4].replaceAll('"go"', '"界"'))).trim(),
    '界界界 界界界 9',
  )
})

test('every strings operation prints the documented result', async () => {
  const rows = [
    ...strings.matchAll(/^\| `(strings\.[^`]+)` +\| `([^`]+)` +\|/gm),
  ]
  assert.equal(rows.length, 13)
  const prints = rows.map(([, expr]) => 'fmt.Println(' + expr + ')').join('\n')
  const source =
    'package main\nimport "fmt"\nimport "strings"\nfunc main(){\ns:="go,go"\n' +
    prints +
    '\n}'
  assert.equal(
    (await run(source)).trimEnd(),
    rows.map(([, , result]) => result).join('\n'),
  )
})

test('breakage rows produce the exact diagnostic or output shown', async () => {
  const section = strings
    .split('<summary>Break it and repair it</summary>')[1]
    .split('</details>')[0]
  const rows = [...section.matchAll(/^\| `([^`]+)` +\| `([^`]+)`/gm)]
  assert.equal(rows.length, 4)
  for (const [, body, expected] of rows) {
    const source = 'package main\nimport "fmt"\nfunc main(){\n' + body + '\n}'
    if (/^(panic:|cannot assign)/.test(expected))
      await assert.rejects(run(source), (error) =>
        error.message.includes(expected),
      )
    else assert.equal((await run(source)).trim(), expected)
  }
})

test('guided text visits keep a recap and allow reopening the lesson without exposing it in a check', async () => {
  const { model } = require('../src/instructor')
  const state = { session: { mode: 'Guided', id: 'letters' } }
  const saved = {}
  let reopen
  const opened = []
  const show = require('../src/commands/topic')({
    vscode: {
      ViewColumn: { Beside: -2 },
      Uri: { file: (f) => f },
      commands: { executeCommand: (...args) => opened.push(args) },
    },
    ui: { showInformationMessage() {} },
    command: (name, fn) => {
      assert.equal(name, 'topic')
      reopen = fn
    },
    state,
    store: { get: (k, d) => saved[k] ?? d, update: (k, v) => (saved[k] = v) },
    log: { appendLine: assert.fail },
  })
  await show('letters')
  state.session.id = 'audit'
  await show('audit')
  assert.equal(opened.length, 1)
  assert.match(model(state.session, {}, true).topic.recap, /bytes/)
  await reopen()
  assert.equal(opened.length, 2)
  assert.equal(opened[1][0], 'vscode.openWith')
  assert.equal(opened[1][2], 'vscode.markdown.preview.editor')
  assert.deepEqual(opened[1][3], {
    viewColumn: -2,
    preserveFocus: true,
    preview: false,
  })
  assert.equal(opened[1][1], path.join(folder, 'strings', 'reference.md'))
  saved.learner = 'New learner'
  await show('audit')
  assert.equal(opened.length, 3)
  for (const session of [
    { mode: 'Challenge' },
    { mode: 'Guided', assessment: 'code' },
    { mode: 'Guided', reduced: true },
  ]) {
    state.session = { id: 'letters', ...session }
    assert.equal(model(state.session, {}, true).topic, undefined)
    await reopen()
  }
  assert.equal(opened.length, 3)
})

test('validate topic content and reject missing parts or stale IDs', (t) => {
  const { load, validate, topics } = require('../src/content/topics')
  const catalog = require('../src/lesson')
  for (const topic of topics) {
    validate(topic, catalog)
    assert.throws(
      () => validate({ ...topic, lessonIds: ['missing'] }, catalog),
      /Unknown lesson/,
    )
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'missing-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  fs.cpSync(path.join(folder, 'strings'), dir, { recursive: true })
  fs.unlinkSync(path.join(dir, 'intro.md'))
  assert.throws(() => load(dir), /intro.md/)
})

test('check the prediction, repair and quick check with Go', async () => {
  const { predict, check, repairs } =
    require('../src/content/topics').lessonTopic('letters')
  const program =
    'package main\nimport "fmt"\nfunc main(){' +
    predict.snippet +
    ';fmt.Println(len([]rune("é界")) == 2)}'
  assert.equal(
    (await run(program)).trim(),
    predict.answer + '\n' + (check.answer === 'Yes'),
  )
  assert.notEqual(
    (await run(repairs.letters.start)).trim(),
    repairs.letters.output,
  )
  assert.equal(
    (await run(repairs.letters.solved)).trim(),
    repairs.letters.output,
  )
})

test('compile strings cheatsheet fragments with their inputs in scope', async () => {
  const { rows } = require('../src/content/topics').lessonTopic(
    'letters',
  ).cheatsheet
  const code = Object.fromEntries(rows)
  const prints = [
    'Find',
    'Change',
    'Split and join',
    'Length',
    'Number to text',
    'Character tests',
  ]
    .flatMap((label) => code[label].split(/; |\n/))
    .map((expr) => 'fmt.Println(' + expr.split('//')[0].trim() + ')')
  const source = [
    'package main',
    'import ("fmt";"strings";"slices";"strconv";"unicode")',
    'func main(){',
    's:="go";parts:=[]string{"g","o"};r:=\'a\'',
    ...prints,
    code['Build in a loop'],
    code['Loop over characters'].replace('{ }', '{fmt.Println(i,r)}'),
    '{',
    code['Reverse a string'],
    '}',
    code['Text to number'],
    code['Letter to 0..25'],
    'fmt.Println(s,n,f,err,i)',
    '}',
  ].join('\n')
  assert.match(await run(source), /og 42 1.5 <nil> 0/)
})
