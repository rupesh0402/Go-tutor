const assert = require('node:assert/strict')
const vscode = require('vscode')
exports.run = async () => {
  const extension = vscode.extensions.getExtension('localcoach.go-drill-coach')
  const api = await extension.activate()
  const commands = await vscode.commands.getCommands()
  for (const entry of extension.packageJSON.contributes.commands) {
    assert.ok(commands.includes(entry.command), entry.command)
  }
  if (process.env.GO_TUTOR_WORKSPACE) {
    await expectButtons(
      'Run and Check',
      'Hint',
      'Browse course',
      'Glossary',
      'Choose path',
    )
    await vscode.commands.executeCommand('goDrill.experiment')
    await expectButtons('Run experiment', 'Return to lesson')
    assert.equal(api.active(), false)
    await vscode.commands.executeCommand('goDrill.return')
    await expectButtons('Run and Check', 'Hint', 'Explain this line')
    await vscode.commands.executeCommand('workbench.action.closeSidebar')
    await vscode.commands.executeCommand('goDrill.continue')
    await expectButtons('Run and Check', 'Hint', 'Browse course')
  }
  const doc = await vscode.workspace.openTextDocument({
    language: 'go',
    content: 'package main',
  })
  await vscode.window.showTextDocument(doc)
  assert.equal(api.active(), false)
  await vscode.commands.executeCommand('goDrill.show')
  async function expectButtons(...labels) {
    for (let i = 0; i < 100; i++) {
      if (labels.every((label) => api.instructorButtons().includes(label)))
        return
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    assert.fail(
      'Missing sidebar controls: ' +
        labels +
        '. Saw ' +
        api.instructorButtons(),
    )
  }
  await expectButtons(
    'Browse course',
    process.env.GO_TUTOR_WORKSPACE ? 'Return to lesson' : 'Continue course',
  )
  await vscode.commands.executeCommand('workbench.action.closeSidebar')
  await vscode.commands.executeCommand('goDrill.show')
  await expectButtons(
    'Browse course',
    process.env.GO_TUTOR_WORKSPACE ? 'Return to lesson' : 'Continue course',
  )
  assert.equal(api.active(), false)
  console.log('GO_COACH_HOST_OK')
}
