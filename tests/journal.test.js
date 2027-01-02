const test = require('node:test')
const assert = require('node:assert/strict')

test('journal saves edited text on consent, separates learners and supports deletion', async () => {
  const data = new Map()
  let open, options, detail
  const inputs = ['edited', undefined, 'edited', 'count runes']
  require('../src/commands/journal')({
    command: (_, fn) => {
      open = fn
    },
    state: { currentDiagnostic: { evidence: 'private' } },
    store: {
      get: (k, v) => data.get(k) ?? v,
      update: (k, v) => data.set(k, v),
    },
    ui: {
      showQuickPick: (list) => {
        options = list
        return list.at(-1)
      },
      showInputBox: () => inputs.shift(),
      showInformationMessage: (_, opts) => {
        detail = opts.detail
        return 'Delete note'
      },
    },
  })
  await open()
  assert.equal(data.size, 0)
  await open()
  assert.equal(data.get('journal:Default')[0].message, 'edited')
  data.set('learner', 'Second')
  await open()
  assert.equal(options.length, 1)
  data.delete('learner')
  await open()
  assert.equal(detail, 'count runes')
  assert.deepEqual(data.get('journal:Default'), [])
})
