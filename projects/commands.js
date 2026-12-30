const path = require('node:path')
const project = require('./project')

function register(vscode, context, command, log, refresh) {
  const { window: ui, workspace: ws, Uri } = vscode
  let grading = false,
    lastError
  const keyFor = (dir) => project.identify(dir).id + ':' + dir
  const attempts = (dir) => context.workspaceState.get(keyFor(dir), 0)

  function model() {
    const dir = currentDir()
    if (!dir) return
    const spec = project.identify(dir)
    return {
      diagnosis: lastError?.dir === dir ? lastError.diagnosis : undefined,
      title: spec.title,
      mode: 'Independent project',
      task: spec.task,
      step: grading
        ? 'Grading…'
        : 'Read PROJECT.md, then save both source files before grading.',
      command: 'go test -v ./...',
      why: 'Run the visible tests. Grade Project adds error and executable checks.',
      actions: ['gradeProject', 'terminal', 'startProject', 'continue'],
      busy: grading,
      solution:
        attempts(dir) >= 3
          ? Object.entries(spec.solution)
              .map(([name, src]) => '// ' + name + '\n' + src)
              .join('\n')
          : undefined,
    }
  }

  function currentDir() {
    const uri = ui.activeTextEditor?.document.uri
    if (!ws.isTrusted || uri?.scheme !== 'file') return
    const folder = ws.getWorkspaceFolder(uri)
    if (!folder) return
    let dir = path.dirname(uri.fsPath)
    while (true) {
      if (project.identify(dir)) return dir
      if (dir === folder.uri.fsPath || dir === path.dirname(dir)) return
      dir = path.dirname(dir)
    }
  }

  command('startProject', async () => {
    const root = ws.workspaceFolders?.find(
      (folder) => folder.uri.scheme === 'file',
    )
    if (!ws.isTrusted || !root)
      return ui.showInformationMessage('Open a trusted local workspace first.')
    const pick = await ui.showQuickPick(
      project.catalog.map((spec) => ({
        label: spec.title,
        detail: spec.task,
        spec,
      })),
      { title: 'Choose an independent project · creates a new folder' },
    )
    if (!pick) return
    const dir = await project.create(root.uri.fsPath, pick.spec)
    for (const name of [...pick.spec.sources, 'PROJECT.md']) {
      await ui.showTextDocument(Uri.file(path.join(dir, name)), {
        preview: false,
      })
    }
  })

  async function grade() {
    const dir = currentDir()
    if (!dir)
      return ui.showInformationMessage(
        'Open a file in a generated project first.',
      )
    if (grading) return
    const spec = project.identify(dir)
    grading = true
    try {
      const dirty = () =>
        ws.textDocuments.some(
          (doc) =>
            doc.isDirty &&
            spec.sources.some((name) => path.join(dir, name) === doc.fileName),
        )
      if (dirty())
        return ui.showWarningMessage(
          'Save both project source files before grading.',
        )
      const snapshot = await project.readSources(dir)
      const consent = await ui.showWarningMessage(
        'Run your saved project with editor permissions?',
        {
          modal: true,
          detail:
            dir +
            '\nCompile ' +
            spec.sources.join(' and ') +
            ' with the original tests in a temporary module. Only run trusted code.',
        },
        'Grade',
      )
      if (consent !== 'Grade' || currentDir() !== dir || dirty()) return
      const key = keyFor(dir)
      refresh()
      const controller = new AbortController()
      let failure
      try {
        await ui.withProgress(
          {
            location: vscode.ProgressLocation.Notification,
            title: 'Checking ' + spec.title,
            cancellable: true,
          },
          async (_, token) => {
            const subscription = token.onCancellationRequested(() =>
              controller.abort(),
            )
            try {
              await project.grade(snapshot, controller.signal, spec)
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
        spec.sources.some((name) => latest[name] !== snapshot[name])
      )
        return ui.showWarningMessage('Source changed. Save and grade again.')
      if (failure) {
        log.appendLine(spec.title + ' · ' + dir + '\n' + failure.message)
        if (!failure.code) {
          const failures = attempts(dir) + 1
          await context.workspaceState.update(key, failures)
          if (failures >= 3)
            for (const [name, src] of Object.entries(spec.solution))
              log.appendLine('Worked solution · ' + name + '\n' + src)
        }
        const src =
          snapshot[
            spec.sources.find((name) =>
              failure.message.includes(path.basename(name) + ':'),
            )
          ] || ''
        lastError = {
          dir,
          diagnosis: require('../lessons/explain').explain(
            failure.message,
            src,
            {},
            attempts(dir),
          ),
        }
        await vscode.commands.executeCommand('goDrill.show')
        return
      }
      lastError = undefined
      await context.workspaceState.update(key, undefined)
      log.appendLine('Passed ' + spec.title + ' · ' + dir)
      ui.showInformationMessage(
        spec.title +
          ' passed. Review PROJECT.md for design and complexity questions.',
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
