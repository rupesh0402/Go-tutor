const path = require('node:path')
const project = require('./project')

function register(vscode, context, command, log, refresh) {
  const { window: ui, workspace: ws, Uri } = vscode
  let grading = false
  const attempts = (dir) => context.workspaceState.get('wordfreq:' + dir, 0)

  function model() {
    const dir = currentDir()
    if (!dir) return
    return {
      title: 'Word Frequency',
      mode: 'Independent project',
      task: 'Count words in words.go. Write the sorted CLI report in main.go.',
      step: grading
        ? 'Grading…'
        : 'Read PROJECT.md, then save both files before grading.',
      command: 'go test -v',
      why: 'Run the visible tests. Grade Project adds error and executable checks.',
      actions: ['gradeProject', 'terminal', 'startProject', 'continue'],
      busy: grading,
      solution:
        attempts(dir) >= 3
          ? Object.entries(require('./solution'))
              .map(([name, src]) => '// ' + name + '\n' + src)
              .join('\n')
          : undefined,
    }
  }

  function currentDir() {
    const uri = ui.activeTextEditor?.document.uri
    if (!ws.isTrusted || uri?.scheme !== 'file') return
    const dir = path.dirname(uri.fsPath)
    if (project.isProject(dir) && ws.getWorkspaceFolder(uri)) return dir
  }

  command('startProject', async () => {
    const root = ws.workspaceFolders?.find(
      (folder) => folder.uri.scheme === 'file',
    )
    if (!ws.isTrusted || !root)
      return ui.showInformationMessage('Open a trusted local workspace first.')
    const dir = await project.create(root.uri.fsPath)
    for (const name of ['words.go', 'main.go', 'PROJECT.md']) {
      await ui.showTextDocument(Uri.file(path.join(dir, name)), {
        preview: false,
      })
    }
  })

  async function grade() {
    const dir = currentDir()
    if (!dir)
      return ui.showInformationMessage(
        'Open a file in a generated Word Frequency project first.',
      )
    if (grading) return
    grading = true
    try {
      const dirty = () =>
        ws.textDocuments.some(
          (doc) =>
            doc.isDirty &&
            project.sources.includes(path.basename(doc.fileName)) &&
            path.dirname(doc.fileName) === dir,
        )
      if (dirty())
        return ui.showWarningMessage(
          'Save main.go and words.go before grading.',
        )
      const snapshot = await project.readSources(dir)
      const consent = await ui.showWarningMessage(
        'Run your saved project with editor permissions?',
        {
          modal: true,
          detail:
            dir +
            '\nCompile main.go and words.go with the original tests in a temporary module. Only run trusted code.',
        },
        'Grade',
      )
      if (consent !== 'Grade' || currentDir() !== dir || dirty()) return
      const key = 'wordfreq:' + dir
      refresh()
      const controller = new AbortController()
      let failure
      try {
        await ui.withProgress(
          {
            location: vscode.ProgressLocation.Notification,
            title: 'Checking Word Frequency',
            cancellable: true,
          },
          async (_, token) => {
            const subscription = token.onCancellationRequested(() =>
              controller.abort(),
            )
            try {
              await project.grade(snapshot, controller.signal)
            } finally {
              subscription.dispose()
            }
          },
        )
      } catch (error) {
        failure = error
      }
      if (controller.signal.aborted) return
      const latest = await project.readSources(dir)
      if (
        dirty() ||
        project.sources.some((name) => latest[name] !== snapshot[name])
      )
        return ui.showWarningMessage('Source changed. Save and grade again.')
      if (failure) {
        log.appendLine('Word Frequency · ' + dir + '\n' + failure.message)
        if (!failure.code) {
          const failures = attempts(dir) + 1
          await context.workspaceState.update(key, failures)
          if (failures >= 3)
            for (const [name, src] of Object.entries(require('./solution')))
              log.appendLine('Worked solution · ' + name + '\n' + src)
        }
        log.show(true)
        return
      }
      await context.workspaceState.update(key, undefined)
      log.appendLine('Passed Word Frequency · ' + dir)
      ui.showInformationMessage(
        'Word Frequency passed. Review PROJECT.md for design and complexity questions.',
      )
    } catch (error) {
      ui.showErrorMessage('Unable to grade project. ' + error.message)
    } finally {
      grading = false
      refresh()
    }
  }
  command('gradeProject', grade)
  return { currentDir, grade, model }
}
module.exports = { register }
