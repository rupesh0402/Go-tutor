const course = require('../course')
const journey = require('../lessons/learning/journey')
const { diagnose } = require('../lessons/help/diagnosis')
const coaching = require('../lessons/help/coaching')
const adaptive = require('../lessons/learning/adaptive')
const path = require('node:path')
const { lessons } = require('../engine')

function achievement(run) {
  const title = lessons.lookup(run.id).title
  if (run.review) return 'You passed the review for ' + title
  if (run.failures) return 'You fixed ' + title + ' after a failed check'
  return 'You passed ' + title
}

module.exports = function registerNavigation({
  vscode,
  context,
  ui,
  ws,
  state,
  managed,
  docker,
  root,
  store,
  log,
  current,
  active,
  lesson,
  save,
  history,
  skills,
  currentPass,
  disable,
  command,
  refresh,
  draw,
  showInstructor,
  projects,
  showTopic,
}) {
  async function openSaved(fresh = false) {
    const target = state.session
    if (!target) return
    try {
      const doc = await ws.openTextDocument(vscode.Uri.parse(target.uri))
      if (target !== state.session) return
      if (managed && !docker) target.uri = doc.uri.toString()
      const end = doc.lineAt(doc.lineCount - 1).range.end
      await ui.showTextDocument(doc, {
        preview: false,
        selection: fresh ? new vscode.Range(end, end) : undefined,
      })
      target.paused = false
      await save()
      refresh()
      if (
        (managed || target.topicStep === 'debrief') &&
        target === state.session
      )
        showInstructor().then(undefined, (e) => log.appendLine(e.message))
    } catch (e) {
      ui.showErrorMessage(
        'Unable to reopen the lesson. Use Continue Course to retry or Start Lesson to choose another file. ' +
          e.message,
      )
    }
  }
  async function begin(l, root, previous, assessment) {
    if (!(await diagnose(l, ui)) || state.session !== previous) return
    const file = await course.create(root, l)
    if (state.session !== previous) return
    const duration = previous?.started
      ? (Date.now() - previous.started) / 1000
      : 180
    const pace = previous?.failures ? 35 : duration < 90 ? 90 : 60
    const mode =
      assessment === 'interview'
        ? 'Interview'
        : l.review
          ? 'Challenge'
          : l.id === 'pair'
            ? 'Interview'
            : 'Guided'
    state.session = {
      id: l.id,
      generated: true,
      assessment,
      review: !!l.review,
      reviewVersion: l.review ? 2 : undefined,
      resumeAfter: l.review ? previous?.resumeAfter || previous?.id : undefined,
      uri: vscode.Uri.file(file).toString(),
      mode,
      hints: 0,
      root,
      pace,
      started: Date.now(),
      continuous: true,
    }
    if (
      mode === 'Guided' &&
      !assessment &&
      require('../content/topics').lessonTopic(l.id)
    )
      state.session.topicStep = 'intro'
    if (mode === 'Interview')
      state.session.deadline = state.session.started + (l.minutes || 20) * 60000
    // Keep only the course example for the next lesson, never the learner's buffer.
    state.previousSolution =
      state.verified?.submitted &&
      state.verified.run === previous &&
      !assessment &&
      !l.review &&
      previous.id !== l.id
        ? {
            run: state.session,
            example: {
              ...coaching.reference(previous),
              achievement: achievement(previous),
            },
          }
        : undefined
    state.verified = undefined
    await save()
    await openSaved(true)
    if (mode === 'Guided' && !assessment) await showTopic(l.id)
  }
  async function advance(run) {
    const all = history()
    const due = adaptive.due(all, lessons)
    const l = due
      ? adaptive.review(due)
      : skills().path
        ? journey.nextOnPath(skills().path, run.resumeAfter || run.id, all)
        : course.next(run.resumeAfter || run.id, all)
    if (!l) {
      const unfinished = lessons.find((item) => !history()[item.id]?.passes)
      if (unfinished) {
        return begin(
          unfinished,
          run.root || path.dirname(vscode.Uri.parse(run.uri).fsPath),
          run,
        )
      }
      run.complete = true
      await save()
      refresh()
      const choice = await ui.showInformationMessage(
        'Coding path complete. Continue with mastery checks or an independent project.',
        'Mastery',
        'Start Project',
      )
      if (choice)
        setTimeout(
          () =>
            vscode.commands.executeCommand(
              choice === 'Mastery' ? 'goDrill.mastery' : 'goDrill.startProject',
            ),
          0,
        )
      return
    }
    try {
      await begin(
        l,
        run.root || path.dirname(vscode.Uri.parse(run.uri).fsPath),
        run,
      )
      if (state.session !== run)
        ui.setStatusBarMessage(
          achievement(run) + ' · Up next: ' + l.title,
          5000,
        )
    } catch (e) {
      ui.showErrorMessage(
        'Your pass is recorded. Retry with Continue Course. ' + e.message,
      )
    }
  }
  command('show', showInstructor)
  command('return', () => state.session && openSaved())
  async function startTrack(track, selectedLesson) {
    if (state.session?.assessment) return openSaved()
    const folder = ws.workspaceFolders?.find((f) => f.uri.scheme === 'file')
    if (!folder || state.busy || !ws.isTrusted)
      return ui.showInformationMessage('Open a trusted practice folder first.')
    const options = track ? lessons.filter((l) => l.track === track) : lessons
    const all = history()
    const first =
      selectedLesson || options.find((l) => !all[l.id]?.passes) || options[0]
    disable()
    await begin(first, folder.uri.fsPath, state.session)
  }
  context.subscriptions.push(
    ws.registerTextDocumentContentProvider('go-tutor-answer', {
      provideTextDocumentContent(uri) {
        const id = uri.path.slice(1, -3)
        return lessons.lookup(id)
          ? coaching.answer({
              id,
              review: uri.query.startsWith('review'),
              reviewVersion: uri.query === 'review2' ? 2 : 1,
            })
          : ''
      },
    }),
  )
  require('../commands/reference')({
    vscode,
    command,
    current,
    active,
    currentPass,
    history,
    startTrack,
    getSession: () => state.session,
  })
  command('refresher', () => startTrack('refresher', lessons.lookup('invoice')))
  command('debugging', () => startTrack('debugging'))
  const trackTerminal = require('../lessons/help/terminal').watch(
    ui,
    context,
    () => {
      if (
        !active() ||
        state.session.mode !== 'Guided' ||
        state.session.reduced ||
        state.session.checked
      )
        return
      return {
        run: state.session,
        doc: current(),
        version: current().version,
        lesson: lesson(),
      }
    },
    (note) => {
      ui.showInformationMessage(note, 'Show instructor').then((choice) => {
        if (choice) showInstructor()
      })
      draw(note)
    },
  )
  command('terminal', async () => {
    const cwdProject = projects.currentDir()
    if (cwdProject)
      return ui
        .createTerminal({
          name: 'Go Tutor · Project',
          cwd: cwdProject,
          message: 'Save the project. Run go test -v or go run .',
        })
        .show()

    if (!active() || !ws.isTrusted)
      return ui.showInformationMessage(
        'Open your active lesson in a trusted workspace first.',
      )
    const doc = current()
    const cwd = path.dirname(doc.uri.fsPath)
    const text = ['invoice', 'flags', 'server'].includes(state.session.id)
      ? 'Save first. Type ' +
        (state.session.id === 'flags' ? 'go run . -name Ada' : 'go run .') +
        '. Stop with Ctrl+C. Use go test -v for edge cases.'
      : state.session.id === 'hello'
        ? 'Save first. Type go run main.go to run. Type go build -o hello . to build, then ./hello to run the binary.'
        : 'Save first. Type go test -v to see individual tests. Use go vet ./... for additional checks.'
    const terminal = ui.createTerminal({
      name: 'Go Tutor · ' + lesson().title,
      cwd,
      message: [
        'File: ' + doc.uri.fsPath,
        doc.isDirty ? 'Unsaved edits! Save before running Go.' : '',
        text,
        'For help press F1 → Go Drill Coach: Explain Terminal Error and paste the error line.',
      ]
        .filter(Boolean)
        .join('\r\n'),
    })
    trackTerminal(terminal, doc)
    terminal.show()
  })
  command('continue', async () => {
    if (state.busy || !ws.isTrusted) return
    if (managed && !state.session?.complete && !state.session?.checked) {
      state.session = await course.ensureLesson(root, store)
    }
    if (
      state.session?.complete &&
      lessons.some((l) => !history()[l.id]?.passes)
    )
      return startTrack()
    if (state.session?.topicStep === 'debrief' && !state.session.complete)
      return openSaved()
    if (state.session?.continuous || state.session?.mode === 'Guided') {
      if (state.session.checked && !state.session.complete)
        return advance(state.session)
      return openSaved()
    }
    const folder = ws.workspaceFolders?.find((f) => f.uri.scheme === 'file')
      ?.uri.fsPath
    if (!folder)
      return ui.showInformationMessage(
        'Open a trusted local practice folder first.',
      )
    const due = adaptive.due(history(), lessons)
    const l = due
      ? adaptive.review(due)
      : lessons.find((item) => !history()[item.id]?.passes)
    if (!l)
      return ui.showInformationMessage(
        'All exercises passed. Start Lesson lets you revisit one.',
      )
    await begin(l, folder, state.session)
  })
  command('start', async () => {
    if (state.session?.assessment) return openSaved()
    const doc = current()
    if (doc?.languageId !== 'go' || doc.uri.scheme !== 'file')
      return ui.showInformationMessage('Open a local .go file first.')
    const choice = await ui.showQuickPick(
      [...lessons, ...lessons.all.filter((l) => !lessons.includes(l))].map(
        (l) => ({
          label: l.name,
          detail: l.incident ? 'Diagnose a log and repair a new file' : l.task,
          id: l.id,
        }),
      ),
      { title: 'Choose a lesson for this file' },
    )
    if (!choice) return
    const selectedLesson = lessons.lookup(choice.id)
    if (selectedLesson.incident) return startTrack('debugging', selectedLesson)
    const mode =
      choice.id === 'pair'
        ? 'Interview'
        : await ui.showQuickPick(['Guided', 'Challenge'], {
            title: 'Challenge hides live guidance',
          })
    if (!mode || current() !== doc) return
    disable()
    state.verified = undefined
    state.session = {
      id: choice.id,
      reduced: mode === 'Guided' && !!history()[choice.id]?.independent,
      mode,
      uri: doc.uri.toString(),
      hints: 0,
      started: Date.now(),
      continuous: mode === 'Guided',
    }
    if (mode === 'Interview') state.session.deadline = Date.now() + 1200000
    await save()
    refresh()
    ui.showInformationMessage('Use package main. ' + lesson().task)
  })
  command('toggle', async () => {
    if (!state.session) return vscode.commands.executeCommand('goDrill.start')
    if (state.session.paused) return openSaved()
    disable()
    state.session.paused = true
    await save()
    refresh()
    ui.showInformationMessage('Lesson stopped.')
  })
  command('reviewBasics', async () => {
    if (!active() || state.session.mode !== 'Guided') return
    const list = require('../lessons/help/guide').prerequisites(
      state.session.id,
    )
    if (!list.length)
      return ui.showInformationMessage(
        'This is the first lesson. Use the walkthrough and Experiment to get started.',
      )
    const pick = await ui.showQuickPick(
      list.map((l) => ({
        label: l.name,
        description: history()[l.id]?.passes
          ? 'Previously passed'
          : 'Practice first',
        detail: l.concept,
        l,
      })),
      { title: 'Review a prerequisite without leaving this exercise' },
    )
    if (!pick) return
    const frames = require('../lessons/help/guide').guide(pick.l, history())
    const doc = await ws.openTextDocument({
      language: 'markdown',
      content: frames
        .map(([heading, text]) => '## ' + heading + '\n\n' + text)
        .join('\n\n'),
    })
    await ui.showTextDocument(doc, {
      viewColumn: vscode.ViewColumn.Beside,
      preserveFocus: true,
    })
  })

  return { openSaved, begin, advance, startTrack }
}
