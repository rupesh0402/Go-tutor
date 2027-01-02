const lessons = require('../../lesson')
const mastery = require('./mastery')
const journey = require('./journey')
const fs = require('node:fs/promises')
const path = require('node:path')
const catalog = require('../../projects/catalog').catalog
const knownProjects = new Set(
  [
    ...catalog,
    ...require('../../projects/portfolio').chapters,
    ...require('../../projects/tickets'),
  ].map((p) => p.id),
)
const format = 'go-tutor-progress/1'
const limit = 512 * 1024
function valid(condition) {
  if (!condition) throw Error('Unsupported or invalid Go Tutor progress file.')
}
function record(value) {
  valid(value && typeof value === 'object' && !Array.isArray(value))
  return value
}
function number(n) {
  valid(
    Number.isSafeInteger(n) && n >= 0 && n <= Number.MAX_SAFE_INTEGER - 1000,
  )
  return n
}
function fields(row, counts, flags = []) {
  const clean = {}
  for (const key of counts)
    if (Object.hasOwn(row, key)) clean[key] = number(row[key])
  for (const key of flags)
    if (Object.hasOwn(row, key)) {
      valid(typeof row[key] === 'boolean')
      clean[key] = row[key]
    }
  return clean
}
// Copy allowed data only. Never accept a path, command, source file or running session.
function portable(input) {
  const { history, mastery: s, resume } = record(input)
  valid(input.format === format)
  record(history)
  record(s)
  record(s.skills)
  valid(
    Array.isArray(s.placement) &&
      s.placement.length <= mastery.placement.length &&
      s.placement.every((v) => typeof v === 'boolean'),
  )
  valid(s.final <= mastery.final.length)
  const state = {
    ...mastery.initial(),
    ...fields(s, ['turn', 'final'], ['complete']),
    placement: [...s.placement],
    projects: {},
  }
  if (s.path) {
    valid(Object.hasOwn(journey.paths, s.path))
    state.path = s.path
  }
  const all = {}
  for (const [id, value] of Object.entries(history)) {
    valid(lessons.lookup(id))
    const row = record(value)
    all[id] = {
      attempts: 0,
      passes: 0,
      hints: 0,
      independent: 0,
      ...fields(row, [
        'attempts',
        'passes',
        'hints',
        'independent',
        'reviews',
        'reviewDue',
      ]),
    }
    if (['correct', 'retry'].includes(row.lastPrediction))
      all[id].lastPrediction = row.lastPrediction
    if (row.mistakes)
      all[id].mistakes = fields(record(row.mistakes), [
        'syntax',
        'unused',
        'undefined',
        'return',
        'types',
        'bounds',
        'nil',
        'alias',
        'blocked',
        'behavior',
        'compile',
        'panic',
      ])
  }
  for (const [id, row] of Object.entries(s.skills)) {
    valid(lessons.lookup(id))
    const r = fields(
      record(row),
      ['time', 'due', 'misses', 'reviewAt', 'spacing'],
      ['recall', 'edge', 'taught', 'redo', 'retained', 'edgeMiss'],
    )
    valid((r.spacing || 0) <= 4)
    state.skills[id] = { due: 0, time: 0, ...r }
  }
  for (const [id, row] of Object.entries(record(s.projects || {}))) {
    valid(knownProjects.has(id))
    state.projects[id] = fields(record(row), [], ['practice', 'independent'])
  }
  if (s.predictions !== undefined)
    state.predictions = require('./predictions').portable(
      s.predictions,
      valid,
      number,
    )
  if (s.interviews) {
    state.interviews = {}
    for (const [id, result] of Object.entries(record(s.interviews))) {
      valid(require('./interviews').lookup(id))
      const row = fields(
        record(result),
        ['attempts', 'onTime', 'seconds', 'runs'],
        ['passed', 'late'],
      )
      valid(
        row.attempts > 0 &&
          row.onTime <= row.attempts &&
          row.seconds >= 0 &&
          row.runs >= 0 &&
          typeof row.passed === 'boolean' &&
          typeof row.late === 'boolean',
      )
      state.interviews[id] = row
    }
  }
  if (resume !== undefined) valid(lessons.lookup(resume))
  return { format, history: all, mastery: state, resume }
}
async function readBackup(file) {
  const st = await fs.lstat(file)
  valid(st.isFile() && st.size <= limit)
  return portable(JSON.parse(await fs.readFile(file, 'utf8')))
}
function capture(store, session) {
  return portable({
    format,
    history: store.get('history', {}),
    mastery: store.get('mastery', mastery.initial()),
    resume: session?.id,
  })
}
function register(vscode, command, store, session, available, activate) {
  const ui = vscode.window
  let switching = false
  command('profiles', async () => {
    if (switching || !available())
      return ui.showInformationMessage(
        'Finish your check or leave the assessment before switching profiles.',
      )
    switching = true
    try {
      const current = store.get('learner', 'Default')
      const others = store.get('savedLearners', [])
      const choice = await ui.showQuickPick(
        [
          {
            label: 'Start fresh',
            detail: 'Archive this profile and keep every practice file.',
            action: 'new',
          },
          {
            label: 'Export progress',
            detail: 'Save a portable JSON snapshot without source files.',
            action: 'export',
          },
          {
            label: 'Import as a new profile',
            detail:
              'Restore a snapshot. Existing learner profiles stay available.',
            action: 'import',
          },
          ...others.map((item, index) => ({
            label: 'Switch to ' + item.name,
            index,
            action: 'switch',
          })),
        ],
        { title: 'Learner · ' + current + ' · Practice folders are shared' },
      )
      if (!choice) return
      if (choice.action === 'export') {
        const uri = await ui.showSaveDialog({
          filters: { 'Go Tutor progress': ['json'] },
          saveLabel: 'Export to a new file',
        })
        if (!uri) return
        valid(uri.scheme === 'file')
        await fs.writeFile(
          uri.fsPath,
          JSON.stringify(capture(store, session()), null, 2),
          { flag: 'wx', mode: 0o600 },
        )
        return ui.showInformationMessage(
          'Exported progress. Keep your code separately.',
        )
      }
      let incoming = others[choice.index]
      if (!incoming) {
        let data = {
          format,
          history: {},
          mastery: mastery.initial(),
          resume: 'hello',
        }
        if (choice.action === 'import') {
          const [uri] =
            (await ui.showOpenDialog({
              canSelectMany: false,
              filters: { 'Go Tutor progress': ['json'] },
            })) || []
          if (!uri) return
          valid(uri.scheme === 'file')
          data = await readBackup(uri.fsPath)
        }
        const name = await ui.showInputBox({
          title: 'Name this learner',
          validateInput: (value) =>
            !value.trim() ||
            value.length > 48 ||
            [current, ...others.map((o) => o.name)].includes(value.trim())
              ? 'Choose a new name of 1–48 characters.'
              : undefined,
        })
        if (!name) return
        incoming = { name: name.trim(), data }
      }
      if (!available()) return
      const data = portable(incoming.data)
      const previous = session()
      const old = { name: current, data: capture(store, previous) }
      // Store resume paths only in local state, separately from portable data.
      if (previous?.generated) old.session = previous
      const retained = others.filter((x) => x.name !== incoming.name)
      const saved = incoming.session
      let local
      if (saved?.id === data.resume && saved.generated && !saved.assessment) {
        const uri = vscode.Uri.parse(saved.uri)
        const folder = vscode.workspace.getWorkspaceFolder(uri)
        if (
          uri.scheme === 'file' &&
          folder &&
          path.relative(folder.uri.fsPath, saved.root || '') === '' &&
          /^(main|age_test)\.go$/.test(path.basename(uri.fsPath))
        )
          local = saved
      }
      await activate(
        {
          learner: incoming.name,
          savedLearners: [...retained, old],
          history: data.history,
          mastery: data.mastery,
          session: local,
          beforeAssessment: undefined,
        },
        data.resume,
      )
    } catch (error) {
      ui.showErrorMessage(
        error.code === 'EEXIST'
          ? 'Choose a new filename. No file was overwritten.'
          : 'Learner profiles · ' + error.message,
      )
    } finally {
      switching = false
    }
  })
}
module.exports = { register, portable, readBackup, capture, format }
