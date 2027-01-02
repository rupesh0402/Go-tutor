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
    await expectButtons('Run', 'Submit', 'Hint')
    assert.deepEqual(api.instructorButtons(), ['Run', 'Submit', 'Hint'])
    const original = vscode.window.activeTextEditor.document
    const text = original.getText()
    await vscode.commands.executeCommand('goDrill.handbook')
    for (let i = 0; i < 50 && !guideTab(); i++)
      await new Promise((resolve) => setTimeout(resolve, 100))
    function guideTab() {
      return vscode.window.tabGroups.all
        .flatMap((group) => group.tabs)
        .find((tab) => tab.label === 'Go from zero')
    }
    assert.ok(guideTab(), 'Missing guide beside the editor')
    assert.equal(vscode.window.activeTextEditor.document, original)
    assert.equal(original.getText(), text)
    await vscode.window.tabGroups.close(guideTab(), true)
    await vscode.commands.executeCommand('goDrill.basics')
    const basicsTab = () =>
      vscode.window.tabGroups.all
        .flatMap((group) => group.tabs)
        .find((tab) => tab.label === 'Practise the basics')
    for (let i = 0; i < 50 && !basicsTab(); i++)
      await new Promise((resolve) => setTimeout(resolve, 100))
    assert.ok(basicsTab(), 'Missing basics practice')
    await vscode.window.tabGroups.close(basicsTab(), true)
    assert.equal(original.getText(), text)
    await vscode.commands.executeCommand('goDrill.practice', 'bug-nilmap')
    const practice = vscode.window.activeTextEditor.document
    assert.match(practice.uri.path, /practice-bug-nilmap\/main\.go$/)
    assert.match(practice.getText(), /var m map/)
    assert.equal(api.active(), false)
    await vscode.commands.executeCommand('goDrill.return')
    assert.equal(vscode.window.activeTextEditor.document, original)
    await vscode.commands.executeCommand('goDrill.rehearse')
    await expectButtons('Run experiment', 'Return to lesson')
    assert.match(vscode.window.activeTextEditor.document.getText(), /TODO/)
    await vscode.commands.executeCommand('goDrill.return')
    await expectButtons('Run', 'Submit', 'Hint')
    assert.equal(vscode.window.activeTextEditor.document.getText(), text)
    await vscode.commands.executeCommand('goDrill.experiment')
    await expectButtons('Run experiment', 'Return to lesson')
    assert.equal(api.active(), false)
    await vscode.commands.executeCommand('goDrill.return')
    await expectButtons('Run', 'Submit', 'Hint')
    await vscode.commands.executeCommand('goDrill.browse', 'letters')
    await expectButtons('Start problem')
    await vscode.commands.executeCommand('goDrill.startProblem')
    await expectButtons('Run', 'Submit', 'Hint')
    const preview = () =>
      vscode.window.tabGroups.all
        .flatMap((group) => group.tabs)
        .find((tab) => tab.label.includes('reference.md'))
    for (let i = 0; i < 50 && !preview(); i++)
      await new Promise((resolve) => setTimeout(resolve, 100))
    assert.ok(preview(), 'Missing strings topic preview')
    assert.ok(api.active(), 'Topic preview took focus from the exercise')
    await vscode.window.tabGroups.close(preview(), true)
    await vscode.commands.executeCommand('workbench.action.closeSidebar')
    await vscode.commands.executeCommand('goDrill.continue')
    await expectButtons('Run', 'Submit', 'Hint')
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
  if (doc.isUntitled && vscode.window.activeTextEditor?.document === doc)
    await vscode.commands.executeCommand(
      'workbench.action.revertAndCloseActiveEditor',
    )
  console.log('GO_COACH_HOST_OK')
}
