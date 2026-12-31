const { examples, program } = require('./foundations')
const { go, inspect } = require('../engine')
const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')
async function run(source) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'coach-scratch-'))
  try {
    await fs.writeFile(path.join(dir, 'main.go'), source)
    return await go(['run', 'main.go'], dir, '', 30000)
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
}
function register(
  vscode,
  context,
  command,
  current,
  active,
  lesson,
  refresh,
  allowed,
) {
  const { window: ui, workspace: ws } = vscode
  const drafts = new WeakMap()
  command('explainLine', async () => {
    const editor = ui.activeTextEditor,
      doc = current()
    const l = drafts.get(doc)?.lesson || (active() && allowed() && lesson())
    if (!editor || !l)
      return ui.showInformationMessage(
        'Open a Guided lesson or an experiment first.',
      )
    const line = editor.selection.active.line
    const text = doc.lineAt(line).text
    const info = await inspect(doc.getText())
    const detail = text.trim()
      ? require('./guide').explainLine(text, info, l)
      : 'Blank lines separate ideas for readers. They do not produce output.'
    await ui.showInformationMessage('Line ' + (line + 1), {
      modal: true,
      detail: text + '\n\n' + detail,
    })
  })
  command('experiment', async () => {
    if (!active() || !allowed()) return
    const l = lesson(),
      e = examples[l.id]
    const content = program(l.id)
    const doc = await ws.openTextDocument({ language: 'go', content })
    drafts.set(doc, {
      lesson: l,
      title: 'Experiment · ' + l.title,
      task: e[5],
      step: 'Predict first, then run your changes. This scratch buffer never earns a pass.',
      actions: ['runExperiment', 'explainLine', 'return'],
    })
    await ui.showTextDocument(doc, { preview: false })
    refresh()
  })
  async function execute() {
    const doc = current(),
      draft = drafts.get(doc)
    if (!draft || draft.busy || !ws.isTrusted) return
    const source = doc.getText()
    const answer = await ui.showWarningMessage(
      'Run this scratch buffer with your account permissions?',
      {
        modal: true,
        detail:
          'Only run trusted code. Changes to this copy will not replace your lesson.',
      },
      'Run',
    )
    if (
      answer !== 'Run' ||
      current() !== doc ||
      source !== doc.getText() ||
      draft.busy
    )
      return
    draft.busy = true
    refresh()
    try {
      const output = await run(source)
      const example = examples[draft.lesson.id]
      const value = output.trim()
      const note =
        value === example[4]
          ? 'Matches the original example.'
          : value === example[8]?.changed
            ? 'Matches the predicted change. ' + example[1]
            : 'What changed from the original?'
      draft.step = 'Output\n' + (output || '(no output)') + '\n' + note
      draft.diagnosis = undefined
    } catch (error) {
      draft.diagnosis = require('./explain').explain(
        error.message,
        source,
        draft.lesson,
      )
      draft.step = error.message.slice(0, 500)
    } finally {
      draft.busy = false
      refresh()
    }
  }
  command('runExperiment', execute)
  function model() {
    const draft = drafts.get(current())
    if (!draft) return
    const { lesson, ...view } = draft
    return view
  }
  return { execute, model }
}
module.exports = { run, register }
