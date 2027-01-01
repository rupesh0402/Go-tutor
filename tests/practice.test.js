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
