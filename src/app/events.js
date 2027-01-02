const interviews = require('../lessons/learning/interviews')
const { lessons, inspect } = require('../engine')

module.exports = function watchEditor({
  vscode,
  context,
  ui,
  ws,
  state,
  managed,
  log,
  current,
  active,
  lesson,
  pending,
  canAuto,
  isAuto,
  disable,
  command,
  refresh,
  showInstructor,
  advance,
  openSaved,
  runChecks,
}) {
  function queue() {
    pending.cancel()
    if (!isAuto() || !ui.state.focused) return
    const run = state.session,
      doc = current(),
      version = doc.version
    pending.schedule(async (signal) => {
      const valid = () =>
        !signal.aborted &&
        isAuto() &&
        ui.state.focused &&
        run === state.session &&
        doc === current() &&
        doc.version === version
      if (!valid() || state.busy) return
      try {
        const info = await inspect(doc.getText())
        if (
          valid() &&
          !state.busy &&
          !info.error &&
          info.pkg === 'main' &&
          info['func:' + lesson().fn] > 0
        )
          await runChecks(signal)
      } catch (e) {
        if (valid()) log.appendLine(e.message)
      }
    })
  }
  command('auto', async () => {
    if (state.autoRoot) {
      disable()
      refresh()
      return
    }
    if (!canAuto())
      return ui.showInformationMessage(
        'Automatic checks require a generated Guided exercise in its trusted practice folder.',
      )
    const run = state.session
    const yes = await ui.showWarningMessage(
      'Run code automatically in this course window?',
      {
        modal: true,
        detail:
          'After edits pause for 1.8 seconds, Go Tutor executes the active guided exercise with your editor permissions. Successful checks wait for Submit. Only enable for your own trusted code. Turn off via Auto: On. Reload resets this permission.',
      },
      'Enable auto checks',
    )
    if (yes && run === state.session && canAuto()) {
      state.autoRoot = run.root
      refresh()
    }
  })
  const clock = setInterval(() => {
    if (active() && state.session.deadline) refresh()
  }, 1000)
  context.subscriptions.push(
    log,
    {
      dispose() {
        disable()
        clearInterval(clock)
        clearTimeout(state.idle)
        clearTimeout(state.timer)
      },
    },
    ui.onDidChangeActiveTextEditor(() => {
      pending.cancel()
      refresh()
    }),
    ui.onDidChangeWindowState((state) => {
      if (!state.focused) pending.cancel()
    }),
    ui.onDidChangeVisibleTextEditors(refresh),
    ws.onDidSaveTextDocument((doc) => {
      if (doc === current()) refresh()
    }),
    ws.onDidChangeTextDocument((e) => {
      if (e.document === current() && active()) {
        if (e.contentChanges.length) queue()
        refresh()
      }
    }),
  )
  refresh()
  if (
    state.session &&
    !interviews.lookup(state.session.id) &&
    !lessons.some((l) => l.id === state.session.id) &&
    !state.session.paused &&
    managed
  ) {
    ui.showInformationMessage(
      'Your saved exercise is still available. Switch to the faster five-lesson refresher?',
      'Start refresher',
    ).then((choice) => {
      if (choice) vscode.commands.executeCommand('goDrill.refresher')
    })
  }
  if (
    state.session &&
    !state.session.paused &&
    !state.session.complete &&
    (managed || state.session.topicStep === 'debrief')
  ) {
    if (state.session.checked && state.session.topicStep !== 'debrief')
      advance(state.session)
    else openSaved()
  }
  if (
    managed &&
    (!state.session || state.session.paused || state.session.complete)
  )
    showInstructor().then(undefined, (e) => log.appendLine(e.message))
}
