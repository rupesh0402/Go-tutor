const test = require('node:test')
const assert = require('node:assert/strict')
const Module = require('node:module')
const course = require('../src/course')
const { lookup } = require('../src/lesson')

// Exercise the actual extension commands with Go, a fake editor and no provider.
test('only Submit advances a passing, unchanged buffer', async (t) => {
  const uri = 'file:///practice/main.go'
  const state = {
    session: { id: 'mean', uri, mode: 'Guided', hints: 0, continuous: true },
  }
  const handlers = {}
  const noop = () => {}
  const good = 'package main\nfunc mean(a,b int)float64{return float64(a+b)/2}'
  let source = good,
    shown,
    saves = 0,
    copied,
    changed,
    diff
  const doc = {
    uri,
    version: 1,
    isDirty: true,
    lineCount: 2,
    getText: () => source,
    save: async () => {
      saves++
      doc.isDirty = false
      return true
    },
  }
  const vscode = {
    window: {
      activeTextEditor: { document: doc, selection: { isEmpty: true } },
      visibleTextEditors: [],
      createOutputChannel: () => ({ appendLine: noop }),
      createTextEditorDecorationType: noop,
      createStatusBarItem: () => ({ show: noop, hide: noop }),
      registerWebviewViewProvider: (_, provider) =>
        provider.resolveWebviewView({
          visible: true,
          onDidChangeVisibility: noop,
          onDidDispose: noop,
          webview: {
            onDidReceiveMessage: noop,
            postMessage: (m) => {
              shown = m
            },
          },
        }),
      showWarningMessage: async (_, options, choice) => choice,
      showQuickPick: async (list) => list[0],
      showInputBox: async ({ value }) => value || 'Why?',
      setStatusBarMessage: noop,
      showInformationMessage: noop,
      onDidChangeActiveTextEditor: noop,
      onDidChangeWindowState: noop,
      onDidChangeVisibleTextEditors: noop,
      showTextDocument: async (document) => {
        vscode.window.activeTextEditor = { document }
      },
    },
    commands: {
      registerCommand: (id, fn) => {
        handlers[id] = fn
      },
      executeCommand: (id, ...args) => {
        if (id === 'goDrill.instructor.focus') return Promise.resolve()
        if (id === 'vscode.diff') diff = args
        else return handlers[id]?.()
      },
    },
    workspace: {
      workspaceFolders: [{ uri: { scheme: 'file', fsPath: '/practice' } }],
      isTrusted: true,
      registerTextDocumentContentProvider: noop,
      onDidSaveTextDocument: noop,
      onDidChangeTextDocument: (fn) => {
        changed = fn
      },
      openTextDocument: async (uri) => ({
        uri,
        lineCount: 1,
        lineAt: () => ({ range: { end: 0 } }),
      }),
    },
    Uri: {
      from: (uri) => uri,
      parse: (uri) => ({ fsPath: '/practice/main.go', toString: () => uri }),
      file: (path) => 'file://' + path,
    },
    env: {
      clipboard: {
        writeText: (text) => {
          copied = text
        },
      },
    },
    ThemeColor: class {},
    Range: class {},
    StatusBarAlignment: {},
  }
  const load = Module._load
  t.mock.method(Module, '_load', function (id, ...args) {
    return id === 'vscode' ? vscode : load.call(this, id, ...args)
  })
  t.mock.method(course, 'create', async (_, l) => '/practice/' + l.id + '.go')
  const subscriptions = []
  t.after(() => subscriptions.forEach((item) => item?.dispose?.()))
  const activate = () =>
    require('../src/extension').activate({
      subscriptions,
      workspaceState: {
        get: (key, fallback) => state[key] ?? fallback,
        update: async (key, value) => {
          state[key] = value
        },
      },
    })
  await activate()
  const command = (name) => handlers['goDrill.' + name]()
  function edit(text) {
    source = text
    doc.version++
    changed({ document: doc, contentChanges: [{}] })
  }
  await command('help')
  const first = shown.step
  await command('help')
  assert.notEqual(shown.step, first)
  await command('mentor')
  assert.match(copied, /mean\(a,b int\)/)
  assert.ok(!copied.includes('package main'))
  await command('check')
  assert.ok(shown.pass)
  assert.match(shown.reference.code, /func mean/)
  assert.match(shown.reference.why, /before division/)
  await command('compare')
  assert.equal(diff[0], uri)
  assert.equal(diff[1].path, '/mean.go')
  diff = undefined
  assert.equal(shown.intro, false)
  assert.equal(saves, 0)
  assert.equal(state.history.mean.passes, 0)
  edit(good.replace('float64(a+b)/2', 'float64((a+b)/2)'))
  assert.ok(!shown.pass)
  assert.equal(shown.reference, undefined)
  await command('compare')
  assert.equal(diff, undefined)
  await command('submit')
  assert.equal(state.history.mean.passes, 0)
  await command('check')
  assert.ok(shown.diagnosis)
  assert.equal(shown.task, lookup('mean').task)
  assert.ok(!shown.pass)
  edit(good)
  await command('check')
  assert.ok(shown.pass)
  assert.equal(state.session.id, 'mean')
  await Promise.all([command('submit'), command('submit')])
  assert.equal(saves, 1)
  assert.equal(state.history.mean.passes, 1)
  assert.equal(state.session.id, 'even')
  assert.equal(shown.reference, undefined)
  assert.match(shown.lastReference.code, /func mean/)
  assert.match(shown.lastReference.achievement, /You fixed Number conversions/)
  assert.equal(shown.count, 1)

  // Practice must not advance a lesson or count as an independent pass.
  const priorHistory = structuredClone(state.history)
  const cards = require('../src/lessons/learning/prediction-cards')
  vscode.window.showInformationMessage = async (_, options, action) =>
    cards.find((c) => c.code === options?.detail)?.answer || action
  await command('predict')
  assert.equal(Object.keys(state.mastery.predictions.items).length, 5)
  assert.equal(state.session.id, 'even')
  assert.deepEqual(state.history, priorHistory)

  // Interview attempts and the timer must stay separate from the course.
  const before = structuredClone(state.history)
  const prior = state.session
  vscode.window.showInformationMessage = async (_, options, action) =>
    action === 'Start round' ? action : undefined
  vscode.workspace.openTextDocument = async (uri) => ({
    ...doc,
    uri,
    lineAt: () => ({ range: { end: 0 } }),
  })
  await command('interview')
  const run = state.session
  assert.equal(run.id, 'nearby')
  assert.equal(run.deadline - run.started, 900000)
  assert.equal(state.beforeAssessment.id, 'even')
  await command('predict')
  await handlers['goDrill.browse']('add')
  assert.equal(state.session.id, 'nearby')
  assert.equal(Object.keys(state.mastery.predictions.items).length, 5)
  await command('check')
  assert.ok(shown.diagnosis)
  assert.equal(state.session.id, 'nearby')
  await command('continue')
  assert.equal(state.session.deadline, run.deadline)
  const r = require('../src/lessons/learning/interviews').lookup(run.id)
  source = 'package main\n' + r.signature + '{' + r.answer + '}'
  await command('check')
  assert.ok(shown.pass)
  await command('submit')
  assert.equal(state.session.id, prior.id)
  assert.equal(state.mastery.interviews.nearby.onTime, 1)
  assert.equal(state.mastery.interviews.nearby.runs, 2)
  assert.equal(state.beforeAssessment, undefined)
  await command('interview')
  assert.equal(state.session.id, 'warmer')
  await command('endInterview')
  assert.equal(state.session.id, prior.id)
  assert.equal(state.mastery.interviews.warmer.passed, false)
  assert.deepEqual(state.history, before)

  await handlers['goDrill.browse']('letters')
  assert.match(shown.flow.snippet, /Go界/)
  await handlers['goDrill.topicAnswer'](shown.lessonKey, '5')
  assert.match(shown.flow.feedback, /Correct/)
  await command('startProblem')
  source = require('../src/lessons/catalog/answers').letters
  await command('check')
  assert.ok(shown.pass)
  await command('submit')
  assert.equal(state.history.letters.passes, 1)
  assert.equal(shown.mode, 'Debrief')
  subscriptions.splice(0).forEach((item) => item?.dispose?.())
  state.session = structuredClone(state.session)
  shown = undefined
  await activate()
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(shown.mode, 'Debrief')
  await command('continue')
  assert.equal(state.session.id, 'letters')
  const key = shown.lessonKey
  await handlers['goDrill.topicAnswer'](key, 'No')
  assert.match(shown.flow.feedback, /Review queued/)
  await handlers['goDrill.topicAnswer'](key, 'Yes')
  assert.equal(state.history.letters.lastPrediction, 'retry')
  assert.ok(state.history.letters.reviewDue)
  assert.equal(state.history.letters.passes, 1)
  await Promise.all([command('nextProblem'), command('nextProblem')])
  assert.equal(state.session.id, 'count')
})
