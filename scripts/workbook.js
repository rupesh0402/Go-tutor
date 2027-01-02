// Export a self-contained course for any editor, with optional Node-based grading.
const fs = require('node:fs/promises')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const source = path.resolve(__dirname, '..')
const lessons = require('../src/lesson')
const course = require('../src/course')
const bench = require('../src/lessons/views/workbench')
const { guide, prerequisites } = require('../src/lessons/help/guide')
const { answer } = require('../src/lessons/help/coaching')
const { program } = require('../src/lessons/catalog/foundations')
const { stage } = require('../src/lessons/learning/journey')
function name(lesson, index) {
  return String(index + 1).padStart(2, '0') + '-' + lesson.id
}
// Embedded into check.js in the unpacked workbook. No extension host needed.
async function grade() {
  const path = require('node:path')
  const fs = require('node:fs/promises')
  const { check, lessons } = require('./tutor/engine')
  const { explain } = require('./tutor/lessons/help/explain')
  const number = process.argv[2] || ''
  const lesson = lessons[Number(number) - 1]
  if (!/^\d{1,2}$/.test(number) || !lesson || process.argv.length !== 3)
    throw Error(
      'Use node check.js 01 through node check.js 75. Open START.md for the index.',
    )
  const file = lesson.id === 'table' ? 'age_test.go' : 'main.go'
  const filename = path.join(__dirname, name(lesson, Number(number) - 1), file)
  const src = await fs.readFile(filename, 'utf8')
  console.log(lesson.name + ' · ' + file)
  if (!/^\s*package\s+main\b/m.test(src))
    throw Error(
      'Write package main on a line of its own below the comments. Then add your function.',
    )
  try {
    await check(lesson.id, src)
  } catch (error) {
    const d = explain(error.message, src, lesson)
    console.log(
      [
        d.title,
        d.where,
        d.code,
        d.evidence,
        d.meaning,
        d.fix,
        'See hints.txt for a walkthrough.',
        d.raw,
      ]
        .filter(Boolean)
        .join('\n\n'),
    )
    process.exitCode = 1
    return
  }
  console.log(
    'Passed. Explain one boundary case and change an input before moving on.',
  )
  const next = lessons[Number(number)]
  console.log(
    next
      ? 'Next · ' + name(next, Number(number)) + ' · ' + next.title
      : 'End of the course. Retry a difficult exercise from memory.',
  )
}
async function create(root) {
  await fs.mkdir(root)
  const write = (file, data) =>
    fs.writeFile(path.join(root, file), data, { flag: 'wx' })
  await fs.copyFile(path.join(source, 'LICENSE'), path.join(root, 'LICENSE'))
  const engine = path.join(root, 'tutor')
  await fs.mkdir(engine)
  for (const f of ['engine.js', 'lesson.js', 'definitions.js', 'inspect.go'])
    await fs.copyFile(path.join(source, 'src', f), path.join(engine, f))
  await fs.cp(
    path.join(source, 'src', 'lessons'),
    path.join(engine, 'lessons'),
    {
      recursive: true,
      filter: (f) => path.extname(f) === '' || f.endsWith('.js'),
    },
  )
  await fs.cp(
    path.join(source, 'src', 'content'),
    path.join(engine, 'content'),
    { recursive: true },
  )
  await write(
    'check.js',
    name.toString() +
      '\n;(' +
      grade.toString() +
      ')().catch(e=>{console.error(e.message);process.exitCode=1})\n',
  )
  await write('Go-Guide.html', require('../src/lessons/views/handbook').html())
  const contents = [
    '# Go Tutor · 75 exercises for any editor',
    'New to Go? Open [Go from zero](Go-Guide.html) in a browser. Each exercise also links to its own reading page.',
    'Start at 01-hello. Open its README.md, type in main.go and save. The first task prints a greeting. Later tasks usually ask for a function that the tests will call. Each exercise has its own folder and Go module.',
    '## Check your code',
    'Install Go 1.22 or later. Open a terminal in the exercise folder. Run `go run main.go` for lesson 1 and `go test -v` for the others. Some exercises begin with a deliberate bug. Only run trusted code. These commands run with your account permissions.',
    'For the full tutor checks, use Node.js 22.13 or later and Go. In the folder containing START.md run `node check.js 01`. Change 01 to the exercise number. The checker reads the saved attempt, uses the original checks and explains failures. No npm install or sign-in is needed. In lesson 38 the checker also verifies that your test catches broken implementations.',
    '## Work without a tutor',
    '1. Predict one ordinary result and one boundary result before typing. Trace the variables on paper.',
    '2. When stuck, open hints.txt. Read one step at a time. Run `go run example/main.go` from the exercise folder to explore a related example.',
    '3. Read the first failure. Change one thing. Keep a note of the input that surprised you.',
    '4. Compare answer.txt after trying. Close it and write the idea again from memory. Return tomorrow and try your hardest exercise unaided.',
    '5. Mark the boxes below yourself. Keep this folder as your notebook. Extract future copies into a different folder so you keep your attempts.',
    '## Course index',
  ]
  for (const [i, l] of lessons.entries()) {
    const folder = name(l, i)
    const dir = path.join(root, folder)
    const file = l.id === 'table' ? 'age_test.go' : 'main.go'
    await fs.mkdir(dir)
    await write(folder + '/' + file, course.starter(l))
    await course.prepare(dir, l)
    await fs.mkdir(path.join(dir, 'example'))
    await write(folder + '/example/main.go', program(l.id))
    const practice = bench.exercise(l)
    if (practice) {
      await fs.mkdir(path.join(dir, 'starter'))
      await write(folder + '/starter/main.go', practice.start)
    }
    const help = bench.guide(l)
    const needs = prerequisites(l.id).map(
      (p) =>
        '[' + p.name + '](../' + name(p, lessons.indexOf(p)) + '/README.md)',
    )
    const next = lessons[i + 1]
    const check = i === 0 ? 'go run main.go' : 'go test -v'
    const brief = [
      '# ' + l.name,
      '[Read first · Beginner guide](../Go-Guide.html#' + l.id + ')',
      stage(l.id).title + ' · ' + l.concept,
      l.incident &&
        '## Read the incident first\n\n```text\n' + l.incident.log + '\n```',
      '## Your task\n\n' +
        (l.signature ? '```go\n' + l.signature + '\n```\n\n' + l.goal : l.task),
      'Open [' +
        file +
        '](' +
        file +
        '). ' +
        (l.id === 'hello'
          ? 'Begin with package main below the comments.'
          : l.broken
            ? 'Inspect the existing code and repair it.'
            : 'Write your solution below the package declaration.'),
      'Save your work. Run `' +
        check +
        '` here. For the complete check run `node ../check.js ' +
        (i + 1) +
        '` here.',
      '## Before you write\n\n' + help.plan,
      practice &&
        'Try `go run starter/main.go`. Edit only the starter until its output matches the sample. Then solve the task in ' +
          file +
          ' without copying the sample caller.\n\n```text\n' +
          practice.output +
          '\n```',
      '## Test your reasoning\n\n' + help.edge,
      'Try the [walkthrough](hints.txt), then compare the [worked answer](answer.txt).',
      needs.length && 'Review first · ' + needs.join(' · '),
      '[All exercises](../START.md)' +
        (next
          ? ' · [Next · ' +
            next.title +
            '](../' +
            name(next, i + 1) +
            '/README.md)'
          : ''),
    ]
    await write(
      folder + '/README.md',
      brief.filter(Boolean).join('\n\n') + '\n',
    )
    await write(
      folder + '/hints.txt',
      [
        l.hints[0],
        l.hints[1],
        ...guide(l, {}).map(([title, body]) => title + '\n' + body),
      ].join('\n\n') + '\n',
    )
    await write(
      folder + '/answer.txt',
      answer({ id: l.id }) + '\n// ' + help.explain + '\n',
    )
    contents.push('- [ ] [' + l.name + '](' + folder + '/README.md)')
  }
  await write('START.md', contents.join('\n\n') + '\n')
}
async function build() {
  const dist = path.join(source, 'dist')
  await fs.mkdir(dist, { recursive: true })
  const tmp = await fs.mkdtemp(path.join(dist, 'workbook-'))
  const folder = 'Go-Tutor-Workbook'
  try {
    await create(path.join(tmp, folder))
    execFileSync('zip', ['-qr', 'course.zip', folder], { cwd: tmp })
    await fs.rename(
      path.join(tmp, 'course.zip'),
      path.join(dist, folder + '.zip'),
    )
    console.log(
      'Built ' + folder + '.zip with ' + lessons.length + ' exercises',
    )
  } finally {
    await fs.rm(tmp, { recursive: true, force: true })
  }
}
if (require.main === module)
  build().catch((e) => {
    console.error(e.message)
    process.exitCode = 1
  })
module.exports = { create, name }
