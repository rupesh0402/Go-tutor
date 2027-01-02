const path = require('node:path')
const project = require('./project')
const fs = require('node:fs/promises')
const { chapters, nextChapter } = require('./portfolio')
const tickets = require('./tickets')

function register(
  vscode,
  context,
  command,
  log,
  refresh,
  history,
  skills,
  saveSkills,
) {
  const { window: ui, workspace: ws, Uri } = vscode
  let grading = false,
    lastError
  const keyFor = (dir) => project.identify(dir).id + ':' + dir
  const attempts = (dir) => context.workspaceState.get(keyFor(dir), 0)

  function model() {
    const dir = currentDir()
    if (!dir) return
    const spec = project.identify(dir)
    const exam = context.workspaceState.get('independent:' + dir, false)
    return {
      diagnosis: lastError?.dir === dir ? lastError.diagnosis : undefined,
      book: exam ? undefined : spec.id,
      title: spec.title,
      mode: spec.chapter
        ? 'Finance project'
        : spec.ticket
          ? 'Workplace ticket'
          : exam
            ? 'Independent project'
            : 'Project practice',
      task: spec.task,
      step: grading
        ? 'Grading…'
        : 'Read PROJECT.md, then save all source files before grading.',
      command: 'go test -v ./...',
      why: 'Run the visible tests. Grade Project adds error and executable checks.',
      actions: [
        'gradeProject',
        'terminal',
        'portfolio',
        'startProject',
        'continue',
      ],
      busy: grading,
      solution:
        !exam && attempts(dir) >= 3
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

  async function openPortfolio(dir, spec) {
    for (const name of [spec.file, 'PROJECT.md'])
      await ui.showTextDocument(Uri.file(path.join(dir, name)), {
        preview: false,
      })
    await vscode.commands.executeCommand('goDrill.show')
  }
  command('portfolio', async () => {
    const root = ws.workspaceFolders?.find((f) => f.uri.scheme === 'file')?.uri
      .fsPath
    if (!root || !ws.isTrusted)
      return ui.showInformationMessage('Open a trusted practice folder first.')
    const attempts = (await fs.readdir(root, { withFileTypes: true }))
      .filter((item) => item.isDirectory())
      .map((item) => {
        const dir = path.join(root, item.name)
        return { dir, spec: project.identify(dir) }
      })
      .filter((x) => x.spec?.chapter || x.spec?.ticket)
      .sort((a, b) => (b.spec.chapter || 0) - (a.spec.chapter || 0))
    const pick = await ui.showQuickPick(
      [
        ...attempts.map(({ dir, spec }) => ({
          label: 'Resume · ' + spec.title,
          detail: path.basename(dir),
          dir,
          spec,
        })),
        ...[chapters[0], ...tickets].map((spec) => ({
          label: 'Start · ' + spec.title,
          detail: spec.task,
          spec,
        })),
      ],
      {
        title: 'Build Ledger over 18 chapters or take a workplace ticket',
        matchOnDetail: true,
      },
    )
    if (!pick) return
    await openPortfolio(
      pick.dir || (await project.create(root, pick.spec)),
      pick.spec,
    )
  })
  command('startProject', async () => {
    const root = ws.workspaceFolders?.find(
      (folder) => folder.uri.scheme === 'file',
    )
    if (!ws.isTrusted || !root)
      return ui.showInformationMessage('Open a trusted local workspace first.')
    const state = skills(),
      all = history()
    const choices = project.catalog
      .map((spec) => {
        const ready = require('./catalog').readiness(spec, state, all)
        const score = state.projects?.[spec.id]
        const earned = score?.independent
          ? ' · independently passed'
          : score?.practice
            ? ' · practiced'
            : ''
        return {
          spec,
          ready,
          label: spec.title,
          description: 'After lesson ' + ready.after + earned,
          detail: ready.missing.length
            ? 'For independent work, reach level 4 in ' +
              ready.missing.map((l) => l.title).join(', ')
            : 'Independent attempt available. ' + spec.task,
        }
      })
      .sort((a, b) => a.ready.after - b.ready.after)
    const pick = await ui.showQuickPick(choices, {
      title: 'Build a project · practice or start with blank files',
      matchOnDetail: true,
    })
    if (!pick) return
    const options = [
      { label: 'Practice with starter code', detail: pick.spec.task },
    ]
    if (!pick.ready.missing.length)
      options.unshift({
        label: 'Independent assessment',
        detail:
          'Start from blank source files. Only the brief and tests are supplied.',
        exam: true,
      })
    else
      options.push({
        label: 'Review prerequisites',
        detail: pick.ready.missing.map((l) => l.name).join(', '),
        review: true,
      })
    const mode = await ui.showQuickPick(options, { title: pick.spec.title })
    if (!mode) return
    if (mode.review) {
      const l = await ui.showQuickPick(
        pick.ready.missing.map((l) => ({
          label: l.name,
          detail: l.concept,
          l,
        })),
        { title: 'Pick a concept to review before your assessment' },
      )
      if (l) await vscode.commands.executeCommand('goDrill.browse', l.l.id)
      return
    }
    const dir = await project.create(root.uri.fsPath, pick.spec, !!mode.exam)
    if (mode.exam)
      await context.workspaceState.update('independent:' + dir, true)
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
          'Save all project source files before grading.',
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
          if (
            failures >= 3 &&
            !context.workspaceState.get('independent:' + dir, false)
          )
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
          diagnosis: require('../lessons/help/explain').explain(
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
      const state = skills()
      state.projects ||= {}
      const row = (state.projects[spec.id] ||= {})
      const independent = context.workspaceState.get(
        'independent:' + dir,
        false,
      )
      row[independent ? 'independent' : 'practice'] = true
      await saveSkills(state)
      await context.workspaceState.update(key, undefined)
      log.appendLine('Passed ' + spec.title + ' · ' + dir)
      if (spec.chapter) {
        const next = nextChapter(spec, snapshot)
        if (!next)
          return ui.showInformationMessage(
            'Ledger complete. Review the deployment recipe and demonstrate the service with fictional accounts.',
          )
        const choice = await ui.showInformationMessage(
          'Passed ' +
            spec.title +
            '. Continue in a new folder using this saved code?',
          'Next chapter',
        )
        if (choice === 'Next chapter' && !dirty() && currentDir() === dir) {
          const saved = await project.readSources(dir)
          if (spec.sources.some((name) => saved[name] !== snapshot[name]))
            return ui.showWarningMessage(
              'The source changed. Grade again to carry forward your latest edits.',
            )
          const root = ws.getWorkspaceFolder(Uri.file(dir))?.uri.fsPath
          if (root) await openPortfolio(await project.create(root, next), next)
        }
        return
      }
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
  return { currentDir, grade, model, grading: () => grading }
}
module.exports = { register }
