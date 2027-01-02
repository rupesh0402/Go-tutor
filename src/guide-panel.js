// Open the beginner guide beside the editor.
module.exports = function registerGuide({
  vscode,
  context,
  command,
  projects,
  active,
  getSession,
}) {
  const ui = vscode.window
  let handbook
  command('handbook', (page) => {
    const project = projects.model()
    if (
      project
        ? !project.book
        : getSession() &&
          !getSession().complete &&
          (getSession().assessment ||
            getSession().mode !== 'Guided' ||
            getSession().reduced)
    )
      return ui.showInformationMessage(
        'Open the beginner guide in Guided mode or project practice.',
      )
    const id =
      (typeof page === 'string' && page) ||
      project?.book ||
      (active() && !getSession().complete && getSession().id) ||
      'start'
    if (!handbook) {
      handbook = ui.createWebviewPanel(
        'goDrill.handbook',
        'Go from zero',
        { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
        {
          enableScripts: true,
          localResourceRoots: [],
          retainContextWhenHidden: true,
        },
      )
      handbook.webview.onDidReceiveMessage((message) => {
        if (message?.type === 'practice' && typeof message.id === 'string')
          return vscode.commands.executeCommand('goDrill.practice', message.id)
      })
      handbook.onDidDispose(() => {
        handbook = undefined
      })
      context.subscriptions.push(handbook)
    } else handbook.reveal(handbook.viewColumn, true)
    handbook.webview.html = require('./lessons/views/handbook').html(id)
  })
}
