const path = require('node:path')
const fs = require('node:fs/promises')
const os = require('node:os')
const { go } = require('../../engine')
function program(card, solved = false) {
  const { task, data, signature } = card
  const imports = task.imports
    .map((name) => 'import ' + JSON.stringify(name))
    .join('\n')
  const stub =
    signature +
    ' {\n\t// TODO: ' +
    task.goal +
    '\n\tpanic("replace this line with your code")\n}'
  return (
    ['package main', imports, data.support, solved ? task.solution : stub]
      .filter(Boolean)
      .join('\n\n') + '\n'
  )
}
function suite(card, indices = [0, 1, 4]) {
  const { task, data } = card
  const checks = indices.map((i) => {
    const input =
      i === 4 && task.checkInput !== undefined
        ? task.checkInput
        : data.inputs[i]
    const expected = JSON.stringify(task.expected[i])
    return (
      'if got:=fmt.Sprint(solve(' +
      input +
      '));got!=' +
      expected +
      '{t.Errorf("solve(%s) returned %q, want %q",' +
      JSON.stringify(input) +
      ',got,' +
      expected +
      ')}'
    )
  })
  return (
    'package main\nimport ("testing";"fmt")\nvar _ ' +
    card.signature.replace('func solve', 'func') +
    ' = solve\nfunc TestSolve(t *testing.T){\n' +
    checks.join('\n') +
    '\n}\n'
  )
}
async function fixtures(card, dir) {
  if (!card.data.assets) return
  const folder = path.join(dir, 'assets')
  await fs.mkdir(folder)
  for (const [name, contents] of Object.entries(card.data.assets)) {
    if (!/^[a-z]+[.]txt$/.test(name)) throw Error('Invalid embedded file')
    await fs.writeFile(path.join(folder, name), contents)
  }
}
async function grade(card, source) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'tutor-write-'))
  try {
    await fixtures(card, dir)
    await fs.writeFile(path.join(dir, 'main.go'), source)
    await fs.writeFile(path.join(dir, 'practice_test.go'), suite(card))
    await go(
      ['test', '-count=1', '-timeout=5s', 'main.go', 'practice_test.go'],
      dir,
      '',
      30000,
    )
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
}
function draft(card, report) {
  return {
    start: program(card),
    title: card.title,
    task: card.question,
    output: card.sample,
    grade: (source) => grade(card, source),
    report,
  }
}
module.exports = { fixtures, program, suite, grade, draft }
