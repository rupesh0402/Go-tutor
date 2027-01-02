const test = require('node:test')
const assert = require('node:assert/strict')
const mentor = require('../src/lessons/help/mentor')
const notebook = require('../src/lessons/learning/notebook')
const lessons = require('../src/lesson')

test('notebook prioritizes queued independent retries and exposes only learning evidence', async () => {
  const row = { passes: 1, attempts: 3, independent: 0 }
  const history = {
    mean: { ...row, mistakes: { types: 2 }, reviewDue: 2, source: 'private' },
    add: { ...row, mistakes: { syntax: 5 }, independent: 1 },
    bill: { ...row, mistakes: {} },
  }
  const items = notebook.entries(history)
  assert.deepEqual(
    items.map((i) => i.id),
    ['mean', 'add'],
  )
  assert.equal(items[0].description, 'Review due')
  assert.match(items[0].detail, /Type mismatch × 2/)
  assert.equal(items[1].description, 'Passed independently')
  assert.doesNotMatch(JSON.stringify(items), /private/)
  let retry
  const ui = {
    showQuickPick: async (list) => list[0],
    showInformationMessage: async () => undefined,
  }
  await notebook.open(ui, history, (x) => {
    retry = x
  })
  assert.equal(retry, undefined)
  ui.showInformationMessage = async (_, opts, action) => action
  await notebook.open(ui, history, (x) => {
    retry = x
  })
  assert.equal(retry.id, 'mean')
})
test('include only selected text and a current diagnostic summary in mentor previews', async () => {
  const selection = { isEmpty: false }
  const ui = {
    activeTextEditor: {
      selection,
      document: {
        getText: (s) => (s === selection ? 'selected line' : 'private'),
      },
    },
  }
  const diagnostic = {
    title: 'Build error',
    meaning: 'Missing name',
    where: 'line 2',
    raw: 'private',
  }
  const prepare = () =>
    mentor.prepare(ui, lessons[3], {}, {}, 'Why?', diagnostic)
  const text = await prepare()
  assert.match(text, /selected line/)
  assert.match(text, /Missing name/)
  assert.doesNotMatch(text, /private/)
  selection.isEmpty = true
  diagnostic.stale = true
  assert.doesNotMatch(await prepare(), /private|selected line|Missing name/)
})
test('preview recipient and size, require consent, discard stale responses and recover locally', async () => {
  let sent = 0,
    reply,
    clipboard,
    choice,
    fail = false,
    active = true
  const model = {
    name: 'Demo',
    vendor: 'Test',
    sendRequest: async () => {
      sent++
      if (fail) throw Error('secret')
      return { text: ['Try ', 'an odd sum.'] }
    },
  }
  const vscode = {
    lm: { selectChatModels: async () => [model] },
    LanguageModelChatMessage: { User: (x) => x },
    env: {
      clipboard: {
        writeText: (t) => {
          clipboard = t
        },
      },
    },
    window: {
      showQuickPick: async (list) => list[1],
      showWarningMessage: async (message, opts) => {
        assert.doesNotMatch(message, /secret/)
        if (message.includes('unavailable')) return 'Copy prompt'
        assert.match(message, /Test · Demo/)
        assert.match(opts.detail, /input tokens/)
        assert.match(opts.detail, /question/)
        return choice
      },
    },
  }
  const ask = () =>
    mentor.askMentor(
      vscode,
      'question',
      () => active,
      (x) => {
        reply = x
      },
    )
  await ask()
  assert.equal(sent, 0)
  choice = 'Send'
  await ask()
  assert.equal(reply, 'Try an odd sum.')
  fail = true
  await ask()
  assert.equal(clipboard, 'question')
  reply = undefined
  model.sendRequest = async () => {
    active = false
    return { text: ['stale'] }
  }
  await ask()
  assert.equal(reply, undefined)
})
