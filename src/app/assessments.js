const mastery = require('../lessons/learning/mastery')
const predictions = require('../lessons/learning/predictions')
const adaptive = require('../lessons/learning/adaptive')
const { lessons } = require('../engine')

module.exports = function registerAssessments({
  vscode,
  ui,
  ws,
  state,
  store,
  log,
  active,
  lesson,
  save,
  history,
  skills,
  saveSkills,
  pending,
  disable,
  command,
  refresh,
  projects,
  openSaved,
  begin,
  startTrack,
}) {
  function showMap() {
    log.appendLine(mastery.map(skills(), history()))
    log.show(true)
  }
  require('../lessons/views/study').register(
    vscode,
    command,
    skills,
    saveSkills,
    history,
    () => state.session,
    active,
    async (id) => {
      if (
        state.busy ||
        state.tutoring ||
        state.session?.assessment ||
        !ws.isTrusted
      )
        return
      const folder = ws.workspaceFolders?.find((f) => f.uri.scheme === 'file')
      if (!folder)
        return ui.showInformationMessage('Open a practice folder first.')
      disable()
      await store.update('beforeAssessment', state.session)
      await begin(
        adaptive.review(lessons.lookup(id)),
        folder.uri.fsPath,
        state.session,
        'code',
      )
    },
  )
  const { finishRound } = require('../commands/timed')({
    vscode,
    command,
    log,
    skills,
    saveSkills,
    store,
    openSaved,
    begin,
    restoreLesson,
    disable,
    refresh,
    clearFeedback: () => (state.verified = state.lastFeedback = undefined),
    isBusy: () => state.busy,
    setBusy: (value) => (state.busy = value),
    isTutoring: () => state.tutoring,
    getSession: () => state.session,
  })
  command('predict', async () => {
    const prior = state.session
    const learner = store.get('learner', 'Default')
    const current = () =>
      state.session === prior &&
      !state.busy &&
      learner === store.get('learner', 'Default') &&
      (!state.session ||
        state.session.complete ||
        (!state.session.assessment && state.session.mode === 'Guided'))
    if (state.tutoring || !current())
      return ui.showInformationMessage(
        'Finish your check or independent exercise before starting predictions.',
      )
    state.tutoring = true
    pending.cancel()
    try {
      await predictions.play(
        ui,
        () => skills().predictions,
        (state) => saveSkills({ ...skills(), predictions: state }),
        current,
      )
    } finally {
      state.tutoring = false
    }
  })
  command('mastery', async () => {
    if (state.session?.assessment === 'interview') return openSaved()
    if (state.busy || state.tutoring || !ws.isTrusted) return
    if (state.session?.assessment) {
      const action = await ui.showInformationMessage(
        'Independent exercise in progress. Run your code, then Submit.',
        'Return to exercise',
        'Leave assessment',
      )
      if (action === 'Return to exercise') return openSaved()
      if (action === 'Leave assessment') await restoreLesson()
      return
    }
    state.tutoring = true
    pending.cancel()
    try {
      await mastery.tutor(
        ui,
        skills(),
        history(),
        saveSkills,
        async (task) => {
          const l = lessons.lookup(task.id)
          if (task.kind === 'learn') {
            if (state.session?.id === task.id && !state.session.checked)
              return openSaved()
            return startTrack(l.track, l)
          }
          const folder = ws.workspaceFolders?.find(
            (f) => f.uri.scheme === 'file',
          )
          if (!folder)
            return ui.showInformationMessage(
              'Open a trusted practice folder first.',
            )
          disable()
          await store.update('beforeAssessment', state.session)
          await begin(
            adaptive.review(l),
            folder.uri.fsPath,
            state.session,
            task.kind,
          )
        },
        showMap,
      )
    } finally {
      state.tutoring = false
      refresh()
    }
  })
  async function restoreLesson() {
    const prior = store.get('beforeAssessment')
    state.session = prior
    await save()
    await store.update('beforeAssessment', undefined)
    if (prior && !prior.complete && !prior.paused) await openSaved()
    refresh()
  }
  require('../commands/progress')({
    command,
    log,
    skills,
    history,
    lesson,
    getSession: () => state.session,
  })
  require('../lessons/learning/profiles').register(
    vscode,
    command,
    store,
    () => state.session,
    () =>
      !state.busy &&
      !state.tutoring &&
      !projects.grading() &&
      !state.session?.assessment &&
      ws.isTrusted,
    async (values, resume) => {
      disable()
      clearTimeout(state.idle)
      clearTimeout(state.timer)
      ++state.revision
      state.busy = true
      try {
        if (store.updateMany) await store.updateMany(values)
        else {
          const previous = Object.keys(values).map((key) => [
            key,
            store.get(key),
          ])
          try {
            for (const [key, value] of Object.entries(values))
              await store.update(key, value)
          } catch (error) {
            for (const [key, value] of previous) await store.update(key, value)
            throw error
          }
        }
        state.session = values.session
        state.verified = state.lastFeedback = undefined
      } finally {
        state.busy = false
        refresh()
      }
      if (state.session) {
        if (!state.session.paused) await openSaved()
        return
      }
      const selected =
        lessons.lookup(resume) ||
        lessons.find((l) => !history()[l.id]?.passes) ||
        lessons[0]
      await startTrack(selected.track, selected)
    },
  )
  command('reset', async () => {
    if (state.busy || state.tutoring || projects.grading()) return
    const prior = state.session
    if (
      await ui.showWarningMessage(
        'Clear coaching progress for this learner? Other profiles and practice files stay in place.',
        { modal: true },
        'Reset',
      )
    ) {
      if (
        state.busy ||
        state.tutoring ||
        projects.grading() ||
        state.session !== prior
      )
        return
      disable()
      state.verified = state.lastFeedback = state.mentorReply = undefined
      state.session = undefined
      refresh()
      await Promise.all([
        save(),
        store.update('history', undefined),
        store.update('mastery', undefined),
        store.update('beforeAssessment', undefined),
      ])
      refresh()
    }
  })

  return { showMap, restoreLesson, finishRound }
}
