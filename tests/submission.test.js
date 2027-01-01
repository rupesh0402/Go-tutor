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
    changed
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
      executeCommand: (id) => handlers[id]?.(),
    },
    workspace: {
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
  t.mock.method(course, 'create', async () => '/practice/add.go')
  const subscriptions = []
  t.after(() => subscriptions.forEach((item) => item?.dispose?.()))
  await require('../src/extension').activate({
    subscriptions,
    workspaceState: {
      get: (key, fallback) => state[key] ?? fallback,
      update: async (key, value) => {
        state[key] = value
      },
    },
  })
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
  assert.equal(shown.intro, false)
  assert.equal(saves, 0)
  assert.equal(state.history.mean.passes, 0)
  edit(good.replace('float64(a+b)/2', 'float64((a+b)/2)'))
  assert.ok(!shown.pass)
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
})
