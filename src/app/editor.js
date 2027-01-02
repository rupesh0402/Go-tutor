const course = require('../course')
const mastery = require('../lessons/learning/mastery')
const predictions = require('../lessons/learning/predictions')
const { explain } = require('../lessons/help/explain')
const instructor = require('../instructor')
const { selected, inspect, guidance } = require('../engine')

module.exports = function registerEditor({
  vscode,
  context,
  ui,
  state,
  current,
  active,
  lesson,
  currentPass,
  canAuto,
  isAuto,
  history,
  skills,
  store,
  remaining,
  record,
  save,
  projects,
  experiments,
  command,
}) {
  const note = ui.createTextEditorDecorationType({
    after: {
      margin: '0 0 0 2em',
      color: new vscode.ThemeColor('editorCodeLens.foreground'),
    },
  })
  const status = ui.createStatusBarItem(vscode.StatusBarAlignment.Left, 100)
  status.command = 'goDrill.check'
  context.subscriptions.push(note, status)
  const updateInstructor = instructor.register(vscode, context, (buttons) => {
    state.instructorButtons = buttons
  })
  function showInstructor() {
    return vscode.commands.executeCommand('goDrill.instructor.focus', {
      preserveFocus: true,
    })
  }
  const highlight = ui.createTextEditorDecorationType({
    isWholeLine: true,
    backgroundColor: new vscode.ThemeColor('editorError.background'),
    borderWidth: '0 0 0 3px',
    borderStyle: 'solid',
    borderColor: new vscode.ThemeColor('editorError.foreground'),
  })
  context.subscriptions.push(highlight)
  const automatic = ui.createStatusBarItem(vscode.StatusBarAlignment.Left, 99)
  automatic.command = 'goDrill.auto'
  context.subscriptions.push(automatic)
  function draw(text, line, live) {
    const autoState = canAuto() ? isAuto() : undefined
    if (autoState === undefined) automatic.hide()
    else {
      automatic.text = autoState ? '$(zap) Auto: On' : 'Auto: Off'
      automatic.tooltip = 'Toggle automatic checks after typing'
      automatic.show()
    }
    const other = experiments.model() || projects.model()
    const editing = !!(active() && !state.session.complete && !other)
    if (editing !== state.lessonActive) {
      state.lessonActive = editing
      vscode.commands.executeCommand('setContext', 'goDrill.lesson', editing)
    }
    const result = editing && currentPass()
    const ready = !!result && !result.submitted && !state.busy
    if (state.canSubmit !== ready) {
      state.canSubmit = ready
      vscode.commands.executeCommand('setContext', 'goDrill.canSubmit', ready)
    }
    const view = instructor.model(
      state.session,
      history(),
      active(),
      text,
      line,
      state.busy,
      state.lastFeedback?.kind === 'check' &&
        state.lastFeedback.run === state.session &&
        state.lastFeedback.doc === current() &&
        state.lastFeedback.version !== current()?.version
        ? state.lastFeedback.text
        : undefined,
      autoState,
      other,
      live ||
        (state.lastFeedback?.run === state.session &&
        state.lastFeedback?.doc === current() &&
        state.lastFeedback?.diagnosis
          ? {
              ...state.lastFeedback.diagnosis,
              stale: state.lastFeedback.version !== current()?.version,
            }
          : undefined),
      {
        ...mastery.summary(skills(), history(), state.session?.id),
        learner: store.get('learner', 'Default'),
        predictions: predictions.summary(skills().predictions),
        unsaved: active() && current().isDirty,
      },
      result && { review: result.review, submitted: result.submitted },
    )
    if (editing && state.previousSolution?.run === state.session)
      view.lastReference = state.previousSolution.example
    if (
      state.session?.mode === 'Guided' &&
      !state.session.assessment &&
      !other
    ) {
      const practice = require('../commands/basics')
      const key = 'basics.v1:' + view.mastery.learner
      view.overview = practice.overview(
        store.get(key, practice.empty()),
        skills().projects,
      )
    }
    state.currentDiagnostic = view.diagnosis
    if (
      view.discussion &&
      state.mentorReply?.run === state.session &&
      state.mentorReply.doc === current() &&
      state.mentorReply.version === current().version
    )
      view.mentorReply = state.mentorReply.text
    updateInstructor(view)
    status.hide()
    for (const editor of ui.visibleTextEditors) {
      const doc = editor.document
      const end = doc.lineAt(doc.lineCount - 1).range.end
      const show = text && selected(state.session, doc.uri.toString())
      editor.setDecorations(
        highlight,
        show && state.session.mode === 'Guided' && line && line <= doc.lineCount
          ? [doc.lineAt(line - 1).range]
          : [],
      )
      editor.setDecorations(
        note,
        show
          ? [
              {
                range: new vscode.Range(end, end),
                renderOptions: { after: { contentText: 'Go › ' + text } },
              },
            ]
          : [],
      )
      if (show && editor === ui.activeTextEditor) {
        status.text = (result ? '$(check) ' : '$(book) ') + text.slice(0, 70)
        status.tooltip = text + ' — Run'
        status.show()
      }
    }
  }

  function refresh() {
    const token = ++state.revision
    clearTimeout(state.idle)
    clearTimeout(state.timer)
    if (!active()) return draw('')
    const doc = current()
    if (state.session.complete)
      return draw(
        skills().complete
          ? 'Mastery complete. Open Progress for your skill map.'
          : 'Coding path complete. Choose Mastery to keep learning.',
      )
    if (['intro', 'debrief'].includes(state.session.topicStep)) return draw('')
    if (state.busy)
      return draw(currentPass() ? 'Submitting…' : 'Checking your work…')
    const pass = currentPass()
    if (pass) return draw(pass.submitted ? 'Submitted.' : 'All checks passed.')
    if (
      state.lastFeedback?.run === state.session &&
      state.lastFeedback.doc === doc &&
      state.lastFeedback.version === doc.version
    )
      return draw(state.lastFeedback.text, state.lastFeedback.line)
    if (state.session.assessment === 'interview') return draw('')
    if (state.session.deadline) {
      const left = remaining()
      return draw(
        (left
          ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
          : 'Time up · submit for review') + ' · Interview',
      )
    }
    if (state.session.mode === 'Challenge' || state.session.reduced)
      return draw('')
    draw('')
    const run = state.session
    if ((run.autoHints || 0) < 2) {
      state.idle = setTimeout(async () => {
        if (
          token !== state.revision ||
          state.session !== run ||
          !active() ||
          !ui.state.focused
        )
          return
        const level = run.autoHints || 0
        run.autoHints = level + 1
        run.hints = Math.max(run.hints, level + 1)
        draw(lesson().hints[level])
        await save()
        await record('hints')
      }, course.delay(run))
    }
    state.timer = setTimeout(async () => {
      const src = doc.getText()
      try {
        const info = await inspect(src)
        if (token === state.revision) {
          const message = guidance(state.session.id, src, info)
          draw(
            message,
            instructor.location(info.error, doc),
            info.error ? explain(info.error, src, lesson()) : undefined,
          )
          if (message === 'Ready to run.') clearTimeout(state.idle)
        }
      } catch (error) {
        if (token === state.revision)
          draw('Check Go installation. ' + error.message.split('\n')[0])
      }
    }, 350)
  }
  command('help', async () => {
    if (!active()) return ui.showInformationMessage('Start a lesson first.')
    if (state.session.mode !== 'Guided')
      return ui.showInformationMessage('Hints are off in this mode.')
    const run = state.session,
      doc = current(),
      version = doc.version
    run.reduced = false
    const hints = lesson().hints
    const message = hints[run.hints++ % hints.length]
    ++state.revision
    clearTimeout(state.idle)
    clearTimeout(state.timer)
    state.lastFeedback = { run, doc, version, text: message }
    draw(message)
    await save()
    await record('hints')
    await showInstructor()
  })
  require('../commands/mentor')({
    vscode,
    command,
    current,
    active,
    lesson,
    skills,
    history,
    refresh,
    showInstructor,
    setReply: (reply) => (state.mentorReply = reply),
    getDiagnostic: () => state.currentDiagnostic,
    getSession: () => state.session,
  })

  return { draw, refresh, showInstructor }
}
