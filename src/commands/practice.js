const path = require('node:path')
const { all, create } = require('../practice')

module.exports = function registerPractice({ vscode, command, ui, ws }) {
  command('practice', async (id) => {
    const folder = ws.workspaceFolders?.find((f) => f.uri.scheme === 'file')
    if (!ws.isTrusted || !folder)
      return ui.showInformationMessage('Open a trusted practice folder first.')
    if (id === undefined) {
      const pick = await ui.showQuickPick(
        all.map(({ id, title, task, starter }) => ({
          id,
          label: title,
          detail: task,
          description: starter ? 'Spot the bug' : 'Interview practice',
        })),
        {
          title: 'Practice this',
          matchOnDetail: true,
          matchOnDescription: true,
        },
      )
      if (!pick) return
      id = pick.id
    }
    const question = all.find((item) => item.id === id)
    if (
      !question ||
      !ws.isTrusted ||
      !ws.workspaceFolders?.some(
        (f) => f.uri.fsPath === folder.uri.fsPath && f.uri.scheme === 'file',
      )
    )
      return
    try {
      const dir = create(id, folder.uri.fsPath, { resume: true })
      const file = path.join(dir, 'main.go')
      await ui.showTextDocument(vscode.Uri.file(file), {
        preview: false,
        viewColumn: vscode.ViewColumn.One,
      })
      ui.createTerminal({
        name: 'Go Tutor · ' + question.title,
        cwd: dir,
        message: 'Save main.go and run go test to check your answer.',
      }).show(true)
    } catch (error) {
      ui.showErrorMessage('Unable to open practice. ' + error.message)
    }
  })
}
