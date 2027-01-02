const journey = require('../learning/journey')
const { go, lessons } = require('../../engine')
const path = require('node:path')
const fs = require('node:fs/promises')
function register(
  vscode,
  command,
  skills,
  save,
  history,
  session,
  active,
  assess,
) {
  const ui = vscode.window
  command('path', async () => {
    const state = skills()
    const pick = await ui.showQuickPick(
      Object.entries(journey.paths).map(([key, [label, id, detail]]) => ({
        label,
        id,
        detail,
        key,
        description: state.path === key ? 'Current path' : '',
      })),
      { title: 'Where are you starting? You can change this anytime.' },
    )
    if (!pick) return
    await save({ ...skills(), path: pick.key })
    const chosen = lessons.lookup(pick.id)
    const action = await ui.showInformationMessage(
      pick.label,
      {
        modal: true,
        detail:
          pick.detail +
          ' Your existing files stay in place. Starting a new exercise changes your resume point.',
      },
      'Start ' + chosen.title,
      'Stay here',
    )
    if (action === 'Start ' + chosen.title && session()?.id !== pick.id)
      await vscode.commands.executeCommand('goDrill.browse', pick.id)
  })
  command('glossary', async () => {
    const item = await ui.showQuickPick(
      Object.entries(journey.glossary).map(([label, detail]) => ({
        label,
        detail,
      })),
      { title: 'Look up a programming term', matchOnDetail: true },
    )
    if (item)
      await ui.showInformationMessage(item.label, {
        modal: true,
        detail: item.detail,
      })
  })
  command('notebook', async () => {
    const prior = session()
    if (
      prior?.assessment ||
      (prior && prior.mode !== 'Guided' && !prior.complete)
    )
      return ui.showInformationMessage(
        'Finish your independent exercise before opening the notebook.',
      )
    return require('../learning/notebook').open(ui, history(), (entry) => {
      if (session() !== prior) return
      if (entry.passed) return assess(entry.id)
      return vscode.commands.executeCommand('goDrill.browse', entry.id)
    })
  })
  command('stageCheck', async () => {
    const stages = journey.dashboard(skills(), history()).stages
    const s = await ui.showQuickPick(
      stages.map((s) => ({
        label: s.index + ' · ' + s.title,
        description: s.independent + '/' + s.ids.length + ' independent',
        detail: s.goal,
        s,
      })),
      { title: 'Stage checks · work in a fresh file without hints' },
    )
    if (!s) return
    const all = history()
    const pick = await ui.showQuickPick(
      s.s.ids.map((id) => ({
        label: lessons.lookup(id).title,
        id,
        description: all[id]?.passes ? 'Independent check' : 'Practice first',
      })),
      { title: 'Pick a skill. Mastery also checks recall and boundary cases.' },
    )
    if (!pick) return
    if (all[pick.id]?.passes) return assess(pick.id)
    return vscode.commands.executeCommand('goDrill.browse', pick.id)
  })
  command('setupCheck', async () => {
    const folder = vscode.workspace.workspaceFolders?.find(
      (f) => f.uri.scheme === 'file',
    )
    if (!folder)
      return ui.showInformationMessage(
        'Open a trusted local practice folder first.',
      )
    const report = []
    for (const args of [['version'], ['env', 'GOROOT']]) {
      try {
        report.push((await go(args, folder.uri.fsPath, '', 10000)).trim())
      } catch (e) {
        report.push(
          e.message +
            ' · Restart the setup menu and check the installation plan.',
        )
        break
      }
    }
    const run = session()
    if (run) {
      const file = vscode.Uri.parse(run.uri).fsPath
      report.push('Lesson folder · ' + path.dirname(file))
      if (!active())
        report.push(
          'Another editor is active. Return to the lesson before submitting.',
        )
      if (
        vscode.workspace.textDocuments.some(
          (d) => d.uri.toString() === run.uri && d.isDirty,
        )
      )
        report.push(
          'Unsaved edits. The terminal can only read the last saved version.',
        )
      let missing = false
      try {
        const source = await fs.readFile(file, 'utf8')
        if (!/^\s*package\s+\w+/m.test(source))
          report.push(
            'No package declaration on disk. Check for a comments-only file and save.',
          )
      } catch (e) {
        report.push(e.message)
        missing = true
      }
      if (run.generated) {
        try {
          await fs.access(path.join(path.dirname(file), 'go.mod'))
        } catch {
          report.push('Missing go.mod. Prepare can add missing course files.')
          missing = true
        }
      }
      const action = await ui.showInformationMessage(
        'Setup check',
        { modal: true, detail: report.join('\n\n') },
        ...(missing && run.generated ? ['Prepare'] : []),
        'Lesson terminal',
      )
      if (run !== session()) return
      if (action === 'Prepare') {
        const dir = path.dirname(file)
        const base =
          lessons.lookup(run.id) ||
          require('../learning/interviews').lookup(run.id)
        if (
          !base ||
          !/^go-[a-zA-Z-]+-[a-zA-Z0-9]{6}$/.test(path.basename(dir)) ||
          !vscode.workspace.getWorkspaceFolder(vscode.Uri.file(dir))
        )
          return
        try {
          await fs.access(file)
          await require('../../course').prepare(
            dir,
            run.review
              ? require('../learning/adaptive').review(
                  base,
                  run.reviewVersion || 1,
                )
              : base,
          )
        } catch (e) {
          if (e.code !== 'ENOENT') throw e
        }
        return vscode.commands.executeCommand('goDrill.continue')
      }
      if (action === 'Lesson terminal' && active())
        return vscode.commands.executeCommand('goDrill.terminal')
    } else
      await ui.showInformationMessage('Setup check', {
        modal: true,
        detail: report.join('\n'),
      })
  })
}
module.exports = { register }
