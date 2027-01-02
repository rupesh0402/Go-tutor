const bench = require('./workbench')
const { examples, program } = require('../catalog/foundations')
const { go, inspect } = require('../../engine')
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
      ? require('../help/guide').explainLine(text, info, l)
      : 'Blank lines separate ideas for readers. They do not produce output.'
    await ui.showInformationMessage('Line ' + (line + 1), {
      modal: true,
      detail: text + '\n\n' + detail,
    })
  })
  command('experiment', () => open(false))
  command('rehearse', () => open(true))
  async function open(rehearse) {
    if (!active() || !allowed()) return
    const l = lesson(),
      e = examples[l.id]
    const practice = rehearse && bench.exercise(l)
    if (rehearse && !practice)
      return ui.showInformationMessage(
        'Practice starters are available in lessons 1–18. Choose Experiment for a complete example.',
      )
    const content = practice ? practice.start : program(l.id)
    const doc = await ws.openTextDocument({ language: 'go', content })
    drafts.set(doc, {
      lesson: l,
      expected: practice?.output,
      title: (practice ? 'Practice · ' : 'Experiment · ') + l.title,
      task: practice
        ? l.goal + '\n\nExpected output\n' + practice.output
        : e[5],
      step: practice
        ? 'Edit the TODO in this scratch file. Run it and compare the output. Your original work stays in place.'
        : 'Predict first, then run your changes. This scratch buffer never earns a pass.',
      actions: ['runExperiment', 'explainLine', 'return'],
    })
    await ui.showTextDocument(doc, { preview: false })
    refresh()
  }
  async function openPractice(item, origin) {
    const doc = await ws.openTextDocument({
      language: 'go',
      content: item.start,
    })
    drafts.set(doc, {
      lesson: origin || {},
      writing: item.grade ? item : undefined,
      expected: item.output,
      title: item.title,
      task: item.task + '\n\nExpected output\n' + item.output,
      step: item.grade
        ? 'Write solve, then choose Run experiment. Passing all cases earns one practice point. Keep the practice question open.'
        : 'Your original file stays unchanged. Scratch runs do not count toward your score.',
      actions: origin ? ['runExperiment', 'return'] : ['runExperiment'],
    })
    await ui.showTextDocument(doc, {
      viewColumn: vscode.ViewColumn.One,
      preview: false,
    })
    refresh()
    await vscode.commands.executeCommand('goDrill.instructor.focus', {
      preserveFocus: true,
    })
  }
  async function execute() {
    const doc = current(),
      draft = drafts.get(doc)
    if (!draft || draft.busy || !ws.isTrusted) return
    const version = doc.version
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
      if (draft.writing) {
        await draft.writing.grade(source)
        if (doc.version !== version) return
        const saved = await draft.writing.report(true)
        draft.step = saved
          ? 'All cases passed. Continue in the practice panel.'
          : 'All cases passed. The question changed, so the score stayed the same.'
        draft.diagnosis = undefined
        return
      }
      const output = await run(source)
      if (doc.version !== version) return
      const example = examples[draft.lesson.id]
      const value = output.trim()
      const note = draft.expected
        ? bench.feedback(value, draft.expected)
        : value === example[4]
          ? 'Matches the original example.'
          : value === example[8]?.changed
            ? 'Matches the predicted change. ' + example[1]
            : 'What changed from the original?'
      draft.step = 'Output\n' + (output || '(no output)') + '\n' + note
      draft.diagnosis = undefined
    } catch (error) {
      if (doc.version !== version) return
      if (draft.writing) await draft.writing.report(false)
      draft.diagnosis = require('../help/explain').explain(
        error.message,
        source,
        draft.lesson,
      )
      draft.step = error.message.slice(0, 500)
    } finally {
      if (doc.version !== version) {
        draft.step =
          'The code changed during the run. Run this version to compare.'
        draft.diagnosis = undefined
      }
      draft.busy = false
      refresh()
    }
  }
  command('runExperiment', execute)
  context.subscriptions.push(
    ws.onDidChangeTextDocument((e) => {
      const draft = drafts.get(e.document)
      if (!draft || !e.contentChanges.length) return
      draft.step = 'Run this version to compare your output.'
      draft.diagnosis = undefined
      if (e.document === current()) refresh()
    }),
  )
  function model() {
    const draft = drafts.get(current())
    if (!draft) return
    const { lesson, writing, ...view } = draft
    return view
  }
  return { execute, model, openPractice }
}
module.exports = { run, register }
