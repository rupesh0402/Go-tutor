const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { create, all } = require('../scripts/practice')

const goTest = (dir) =>
  execFileSync('go', ['test'], { cwd: dir, stdio: 'pipe', timeout: 60000 })

for (const q of all)
  test('practice folder · ' + q.id, () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'practice-'))
    try {
      const dir = create(q.id, root)
      assert.throws(() => goTest(dir), 'the starter must fail')
      fs.writeFileSync(path.join(dir, 'main.go'), q.program)
      goTest(dir)
      assert.throws(() => create(q.id, root), 'never overwrite work')
    } finally {
      fs.rmSync(root, { recursive: true, force: true })
    }
  })

test('Practice This requires trust and a known ID and reopens drafts without running code', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'practice-command-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  let practice, opened, terminal
  const ws = {
    isTrusted: false,
    workspaceFolders: [{ uri: { scheme: 'file', fsPath: root } }],
  }
  const ui = {
    showInformationMessage() {},
    showQuickPick: (items) => items[0],
    showTextDocument: (file) => {
      opened = file
    },
    createTerminal: (options) => {
      terminal = options
      return { show() {} }
    },
  }
  require('../src/commands/practice')({
    vscode: { Uri: { file: (file) => file }, ViewColumn: { One: 1 } },
    ws,
    ui,
    command(name, handler) {
      assert.equal(name, 'practice')
      practice = handler
    },
  })
  await practice('bug-nilmap')
  ws.isTrusted = true
  await practice('../invalid')
  assert.deepEqual(fs.readdirSync(root), [])
  await practice()
  assert.equal(opened, path.join(root, 'practice-iv-evenodd', 'main.go'))
  await practice('bug-nilmap')
  assert.equal(terminal.cwd, path.join(root, 'practice-bug-nilmap'))
  assert.equal(opened, path.join(terminal.cwd, 'main.go'))
  fs.writeFileSync(opened, '// draft')
  await practice('bug-nilmap')
  assert.equal(fs.readFileSync(opened, 'utf8'), '// draft')
})
