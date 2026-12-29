const assert = require('node:assert/strict')
const vscode = require('vscode')
exports.run = async () => {
  const extension = vscode.extensions.getExtension('localcoach.go-drill-coach')
  const api = await extension.activate()
  const commands = await vscode.commands.getCommands()
  for (const entry of extension.packageJSON.contributes.commands) {
    assert.ok(commands.includes(entry.command), entry.command)
  }
  const doc = await vscode.workspace.openTextDocument({
    language: 'go',
    content: 'package main',
  })
  await vscode.window.showTextDocument(doc)
  assert.equal(api.active(), false)
  await vscode.commands.executeCommand('goDrill.show')
  await vscode.commands.executeCommand('workbench.action.closeSidebar')
  assert.equal(api.active(), false)
  console.log('GO_COACH_HOST_OK')
}
