const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const checkpoint = require('../src/checkpoint')

test('browser and desktop resume the same file and reset together', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'go-tutor-state-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const state = path.join(root, 'course.json')
  const a = new Map()
  const b = new Map()
  const adapter = (m) =>
    checkpoint(
      { get: (k) => m.get(k), update: (k, v) => m.set(k, v) },
      state,
      root,
    )
  const browser = adapter(a)
  const desktop = adapter(b)
  const uri = 'file://' + root + '/go-add/main.go'
  await browser.update('session', { id: 'add', uri })
  assert.equal(desktop.get('session').uri, uri)
  await desktop.update('history', { hello: { passes: 1 } })
  assert.equal(browser.get('history').hello.passes, 1)
  await desktop.update('session', undefined)
  assert.equal(browser.get('session'), undefined)
  await browser.update('session', { uri: 'file:///etc/hosts' })
  assert.equal(desktop.get('session'), undefined)
})

test('mastery and the return lesson are shared with path validation', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'go-mastery-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const file = path.join(root, 'state.json')
  const open = () => checkpoint({ get() {}, update() {} }, file, root)
  await open().update('mastery', { final: 7 })
  await open().update('beforeAssessment', { uri: 'file:///outside/main.go' })
  assert.equal(open().get('mastery').final, 7)
  assert.equal(open().get('beforeAssessment'), undefined)
})
