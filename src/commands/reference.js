// Compare answers, browse exercises, open lab guides and explain errors.
const path = require('node:path')
const { lessons } = require('../engine')
const { explain } = require('../lessons/help/explain')

module.exports = function register({
  vscode,
  command,
  current,
  active,
  currentPass,
  history,
  startTrack,
  getSession,
}) {
  const ui = vscode.window
  command('compare', async () => {
    if (
      !active() ||
      getSession().assessment ||
      (!currentPass() && !(getSession().failures >= 3))
    )
      return
    const answer = vscode.Uri.from({
      scheme: 'go-tutor-answer',
      path: '/' + getSession().id + '.go',
      query: getSession().review
        ? 'review' + (getSession().reviewVersion || 1)
        : '',
    })
    await vscode.commands.executeCommand(
      'vscode.diff',
      current().uri,
      answer,
      'Your code ↔ Worked solution',
    )
  })
  command('browse', async (requested) => {
    const chosen = lessons.lookup(requested)
    if (chosen) return startTrack(chosen.track, chosen)
    const all = history()
    const pick = await ui.showQuickPick(
      lessons.map((l) => ({
        label: l.name,
        description: l.track + (all[l.id]?.passes ? ' · passed' : ''),
        detail: l.goal,
        lesson: l,
      })),
      {
        title: 'Choose a fresh exercise',
        matchOnDescription: true,
        matchOnDetail: true,
      },
    )
    if (pick) await startTrack(pick.lesson.track, pick.lesson)
  })
  command('lab', async () => {
    if (
      !active() ||
      !getSession().generated ||
      !require('../lessons/help/practice').practice(getSession().id)
    )
      return ui.showInformationMessage(
        'Open a generated exercise with a lab guide first.',
      )
    const dir = path.dirname(current().uri.fsPath)
    await ui.showTextDocument(vscode.Uri.file(path.join(dir, 'LAB.md')), {
      preview: false,
      preserveFocus: true,
      viewColumn: vscode.ViewColumn.Beside,
    })
  })
  command('explainTerminal', async () => {
    const raw = await ui.showInputBox({
      prompt: 'Paste one Go error line from the terminal',
      placeHolder: "main.go:1:1: expected 'package', found 'EOF'",
    })
    if (!raw?.trim()) return
    const { title, where, meaning, fix } = explain(raw)
    await ui.showInformationMessage(title, {
      modal: true,
      detail: [where, meaning, fix].filter(Boolean).join('\n\n'),
    })
  })
}
