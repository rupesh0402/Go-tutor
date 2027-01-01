const course = require('./course')
const interviews = require('./lessons/interviews')
const mastery = require('./lessons/mastery')
const predictions = require('./lessons/predictions')
const journey = require('./lessons/journey')
const { explain } = require('./lessons/explain')
const { diagnose } = require('./lessons/diagnosis')
const coaching = require('./lessons/coaching')
const adaptive = require('./lessons/adaptive')
const instructor = require('./instructor')
const path = require('node:path')
const vscode = require('vscode')
const { window: ui, workspace: ws } = vscode
const { selected, lessons, inspect, guidance, check } = require('./engine')

exports.activate = async (context) => {
  const workspace =
    ws.workspaceFolders?.length === 1 && ws.workspaceFolders[0].uri
  const docker = process.env.GO_TUTOR_BROWSER === '1'
  const root = docker ? '/home/coder/practice' : process.env.GO_TUTOR_WORKSPACE
  const managed =
    !!root &&
    workspace?.scheme === 'file' &&
    path.relative(root, workspace.fsPath) === ''

  const store =
    managed && docker
      ? require('./checkpoint')(
          context.workspaceState,
          '/home/coder/state/go-tutor.json',
          root,
        )
      : context.workspaceState
  let idle,
    busy = false
  let session = managed
      ? await course.ensureLesson(root, store)
      : store.get('session'),
    timer,
    revision = 0
  const log = ui.createOutputChannel('Go Drill Coach')
  const note = ui.createTextEditorDecorationType({
    after: {
      margin: '0 0 0 2em',
      color: new vscode.ThemeColor('editorCodeLens.foreground'),
    },
  })
  const status = ui.createStatusBarItem(vscode.StatusBarAlignment.Left, 100)
  status.command = 'goDrill.check'
  const current = () => ui.activeTextEditor?.document
  const active = () => selected(session, current()?.uri.toString())
  const lesson = () => {
    const base = lessons.lookup(session?.id) || interviews.lookup(session?.id)
    return session?.review
      ? adaptive.review(base, session.reviewVersion || 1)
      : base
  }
  const save = () => store.update('session', session)
  const history = () => store.get('history', {})
  const skills = () => store.get('mastery', mastery.initial())
  const saveSkills = async (state) => {
    await store.update('mastery', state)
    refresh()
  }
  const remaining = () =>
    Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000))
  const record = async (key) => {
    const all = history()
    const row = (all[session.id] ||= {
      attempts: 0,
      hints: 0,
      passes: 0,
      independent: 0,
    })
    row[key]++
    await store.update('history', all)
  }
  let instructorButtons = []
  const updateInstructor = instructor.register(vscode, context, (buttons) => {
    instructorButtons = buttons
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
  let lastFeedback,
    autoRoot,
    verified,
    previousSolution,
    lessonActive,
    canSubmit,
    currentDiagnostic,
    mentorReply
  function currentPass() {
    return verified &&
      verified.run === session &&
      verified.doc === current() &&
      verified.version === current().version &&
      active()
      ? verified
      : undefined
  }
  const pending = coaching.scheduler()
  const canAuto = () =>
    active() &&
    ws.isTrusted &&
    !!session.root &&
    !(lesson()?.experiment && !session.observed) &&
    coaching.eligible(
      session,
      current().uri.fsPath,
      session.root,
      ws.isTrusted,
    ) &&
    ws.getWorkspaceFolder(current().uri)?.uri.fsPath === session.root
  const isAuto = () => !!autoRoot && canAuto() && autoRoot === session.root
  const automatic = ui.createStatusBarItem(vscode.StatusBarAlignment.Left, 99)
  automatic.command = 'goDrill.auto'
  context.subscriptions.push(automatic)
  function disable() {
    autoRoot = undefined
    pending.cancel()
  }
  function queue() {
    pending.cancel()
    if (!isAuto() || !ui.state.focused) return
    const run = session,
      doc = current(),
      version = doc.version
    pending.schedule(async (signal) => {
      const valid = () =>
        !signal.aborted &&
        isAuto() &&
        ui.state.focused &&
        run === session &&
        doc === current() &&
        doc.version === version
      if (!valid() || busy) return
      try {
        const info = await inspect(doc.getText())
        if (
          valid() &&
          !busy &&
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
  function draw(text, line, live) {
    const autoState = canAuto() ? isAuto() : undefined
    if (autoState === undefined) automatic.hide()
    else {
      automatic.text = autoState ? '$(zap) Auto: On' : 'Auto: Off'
      automatic.tooltip = 'Toggle automatic checks after typing'
      automatic.show()
    }
    const other = experiments.model() || projects.model()
    const editing = !!(active() && !session.complete && !other)
    if (editing !== lessonActive) {
      lessonActive = editing
      vscode.commands.executeCommand('setContext', 'goDrill.lesson', editing)
    }
    const result = editing && currentPass()
    const ready = !!result && !result.submitted && !busy
    if (canSubmit !== ready) {
      canSubmit = ready
      vscode.commands.executeCommand('setContext', 'goDrill.canSubmit', ready)
    }
    const view = instructor.model(
      session,
      history(),
      active(),
      text,
      line,
      busy,
      lastFeedback?.kind === 'check' &&
        lastFeedback.run === session &&
        lastFeedback.doc === current() &&
        lastFeedback.version !== current()?.version
        ? lastFeedback.text
        : undefined,
      autoState,
      other,
      live ||
        (lastFeedback?.run === session &&
        lastFeedback?.doc === current() &&
        lastFeedback?.diagnosis
          ? {
              ...lastFeedback.diagnosis,
              stale: lastFeedback.version !== current()?.version,
            }
          : undefined),
      {
        ...mastery.summary(skills(), history(), session?.id),
        learner: store.get('learner', 'Default'),
        predictions: predictions.summary(skills().predictions),
        unsaved: active() && current().isDirty,
      },
      result && { review: result.review, submitted: result.submitted },
    )
    if (editing && previousSolution?.run === session)
      view.lastReference = previousSolution.example
    currentDiagnostic = view.diagnosis
    if (
      view.discussion &&
      mentorReply?.run === session &&
      mentorReply.doc === current() &&
      mentorReply.version === current().version
    )
      view.mentorReply = mentorReply.text
    updateInstructor(view)
    status.hide()
    for (const editor of ui.visibleTextEditors) {
      const doc = editor.document
      const end = doc.lineAt(doc.lineCount - 1).range.end
      const show = text && selected(session, doc.uri.toString())
      editor.setDecorations(
        highlight,
        show && session.mode === 'Guided' && line && line <= doc.lineCount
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
    const token = ++revision
    clearTimeout(idle)
    clearTimeout(timer)
    if (!active()) return draw('')
    const doc = current()
    if (session.complete)
      return draw(
        skills().complete
          ? 'Mastery complete. Open Progress for your skill map.'
          : 'Coding path complete. Choose Mastery to keep learning.',
      )
    if (busy) return draw(currentPass() ? 'Submitting…' : 'Checking your work…')
    const pass = currentPass()
    if (pass) return draw(pass.submitted ? 'Submitted.' : 'All checks passed.')
    if (
      lastFeedback?.run === session &&
      lastFeedback.doc === doc &&
      lastFeedback.version === doc.version
    )
      return draw(lastFeedback.text, lastFeedback.line)
    if (session.assessment === 'interview') return draw('')
    if (session.deadline) {
      const left = remaining()
      return draw(
        (left
          ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
          : 'Time up · submit for review') + ' · Interview',
      )
    }
    if (session.mode === 'Challenge' || session.reduced) return draw('')
    draw('')
    const run = session
    if ((run.autoHints || 0) < 2) {
      idle = setTimeout(async () => {
        if (
          token !== revision ||
          session !== run ||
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
    timer = setTimeout(async () => {
      const src = doc.getText()
      try {
        const info = await inspect(src)
        if (token === revision) {
          const message = guidance(session.id, src, info)
          draw(
            message,
            instructor.location(info.error, doc),
            info.error ? explain(info.error, src, lesson()) : undefined,
          )
          if (message === 'Ready to run.') clearTimeout(idle)
        }
      } catch (error) {
        if (token === revision)
          draw('Check Go installation. ' + error.message.split('\n')[0])
      }
    }, 350)
  }
  function command(name, fn) {
    context.subscriptions.push(
      vscode.commands.registerCommand('goDrill.' + name, fn),
    )
  }

  async function openSaved(fresh = false) {
    const target = session
    if (!target) return
    try {
      const doc = await ws.openTextDocument(vscode.Uri.parse(target.uri))
      if (target !== session) return
      if (managed && !docker) target.uri = doc.uri.toString()
      const end = doc.lineAt(doc.lineCount - 1).range.end
      await ui.showTextDocument(doc, {
        preview: false,
        selection: fresh ? new vscode.Range(end, end) : undefined,
      })
      target.paused = false
      await save()
      refresh()
      if (managed && target === session)
        showInstructor().then(undefined, (e) => log.appendLine(e.message))
    } catch (e) {
      ui.showErrorMessage(
        'Unable to reopen the lesson. Use Continue Course to retry or Start Lesson to choose another file. ' +
          e.message,
      )
    }
  }
  async function begin(l, root, previous, assessment) {
    if (!(await diagnose(l, ui)) || session !== previous) return
    const file = await course.create(root, l)
    if (session !== previous) return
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
    session = {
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
    if (mode === 'Interview')
      session.deadline = session.started + (l.minutes || 20) * 60000
    // Keep only the course example for the next lesson, never the learner's buffer.
    previousSolution =
      verified?.submitted &&
      verified.run === previous &&
      !assessment &&
      !l.review &&
      previous.id !== l.id
        ? { run: session, example: coaching.reference(previous) }
        : undefined
    verified = undefined
    await save()
    await openSaved(true)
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
      if (session !== run)
        ui.setStatusBarMessage('Passed ' + run.id + ' · ' + l.name, 5000)
    } catch (e) {
      ui.showErrorMessage(
        'Your pass is recorded. Retry with Continue Course. ' + e.message,
      )
    }
  }
  command('show', showInstructor)
  command('return', () => session && openSaved())
  command('auto', async () => {
    if (autoRoot) {
      disable()
      refresh()
      return
    }
    if (!canAuto())
      return ui.showInformationMessage(
        'Automatic checks require a generated Guided exercise in its trusted practice folder.',
      )
    const run = session
    const yes = await ui.showWarningMessage(
      'Run code automatically in this course window?',
      {
        modal: true,
        detail:
          'After edits pause for 1.8 seconds, Go Tutor executes the active guided exercise with your editor permissions. Successful checks wait for Submit. Only enable for your own trusted code. Turn off via Auto: On. Reload resets this permission.',
      },
      'Enable auto checks',
    )
    if (yes && run === session && canAuto()) {
      autoRoot = run.root
      refresh()
    }
  })
  async function startTrack(track, selectedLesson) {
    if (session?.assessment) return openSaved()
    const folder = ws.workspaceFolders?.find((f) => f.uri.scheme === 'file')
    if (!folder || busy || !ws.isTrusted)
      return ui.showInformationMessage('Open a trusted practice folder first.')
    const options = track ? lessons.filter((l) => l.track === track) : lessons
    const all = history()
    const first =
      selectedLesson || options.find((l) => !all[l.id]?.passes) || options[0]
    disable()
    await begin(first, folder.uri.fsPath, session)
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
  command('compare', async () => {
    if (
      !active() ||
      session.assessment ||
      (!currentPass() && !(session.failures >= 3))
    )
      return
    const answer = vscode.Uri.from({
      scheme: 'go-tutor-answer',
      path: '/' + session.id + '.go',
      query: session.review ? 'review' + (session.reviewVersion || 1) : '',
    })
    await vscode.commands.executeCommand(
      'vscode.diff',
      current().uri,
      answer,
      'Your code ↔ Worked solution',
    )
  })
  command('browse', async (requested) => {
    const chosen = lessons.lookup(requested)
    if (chosen) return startTrack(chosen.track, chosen)
    const all = history()
    const pick = await ui.showQuickPick(
      lessons.map((l) => ({
        label: l.name,
        description: l.track + (all[l.id]?.passes ? ' · passed' : ''),
        detail: l.goal,
        lesson: l,
      })),
      {
        title: 'Choose a fresh exercise',
        matchOnDescription: true,
        matchOnDetail: true,
      },
    )
    if (pick) await startTrack(pick.lesson.track, pick.lesson)
  })
  command('lab', async () => {
    if (
      !active() ||
      !session.generated ||
      !require('./lessons/practice').practice(session.id)
    )
      return ui.showInformationMessage(
        'Open a generated exercise with a lab guide first.',
      )
    const dir = path.dirname(current().uri.fsPath)
    await ui.showTextDocument(vscode.Uri.file(path.join(dir, 'LAB.md')), {
      preview: false,
      preserveFocus: true,
      viewColumn: vscode.ViewColumn.Beside,
    })
  })
  command('refresher', () => startTrack('refresher', lessons.lookup('invoice')))
  command('explainTerminal', async () => {
    const raw = await ui.showInputBox({
      prompt: 'Paste one Go error line from the terminal',
      placeHolder: "main.go:1:1: expected 'package', found 'EOF'",
    })
    if (!raw?.trim()) return
    const { title, where, meaning, fix } = explain(raw)
    await ui.showInformationMessage(title, {
      modal: true,
      detail: [where, meaning, fix].filter(Boolean).join('\n\n'),
    })
  })
  command('debugging', () => startTrack('debugging'))
  const trackTerminal = require('./lessons/terminal').watch(
    ui,
    context,
    () => {
      if (
        !active() ||
        session.mode !== 'Guided' ||
        session.reduced ||
        session.checked
      )
        return
      return {
        run: session,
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
    const text = ['invoice', 'flags', 'server'].includes(session.id)
      ? 'Save first. Type ' +
        (session.id === 'flags' ? 'go run . -name Ada' : 'go run .') +
        '. Stop with Ctrl+C. Use go test -v for edge cases.'
      : session.id === 'hello'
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
    if (busy || !ws.isTrusted) return
    if (managed && !session?.complete && !session?.checked) {
      session = await course.ensureLesson(root, store)
    }
    if (session?.complete && lessons.some((l) => !history()[l.id]?.passes))
      return startTrack()
    if (session?.continuous || session?.mode === 'Guided') {
      if (session.checked && !session.complete) return advance(session)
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
    await begin(l, folder, session)
  })
  command('start', async () => {
    if (session?.assessment) return openSaved()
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
    verified = undefined
    session = {
      id: choice.id,
      reduced: mode === 'Guided' && !!history()[choice.id]?.independent,
      mode,
      uri: doc.uri.toString(),
      hints: 0,
      started: Date.now(),
      continuous: mode === 'Guided',
    }
    if (mode === 'Interview') session.deadline = Date.now() + 1200000
    await save()
    refresh()
    ui.showInformationMessage('Use package main. ' + lesson().task)
  })
  command('toggle', async () => {
    if (!session) return vscode.commands.executeCommand('goDrill.start')
    if (session.paused) return openSaved()
    disable()
    session.paused = true
    await save()
    refresh()
    ui.showInformationMessage('Lesson stopped.')
  })
  const experiments = require('./lessons/experiment').register(
    vscode,
    context,
    command,
    current,
    active,
    lesson,
    refresh,
    () => session?.mode === 'Guided' && !session.reduced,
  )
  command('reviewBasics', async () => {
    if (!active() || session.mode !== 'Guided') return
    const list = require('./lessons/guide').prerequisites(session.id)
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
    const frames = require('./lessons/guide').guide(pick.l, history())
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
  const projects = require('./projects/commands').register(
    vscode,
    context,
    command,
    log,
    refresh,
    history,
    skills,
    saveSkills,
  )
  let handbook
  command('handbook', (page) => {
    const project = projects.model()
    if (
      project
        ? !project.book
        : session &&
          !session.complete &&
          (session.assessment || session.mode !== 'Guided' || session.reduced)
    )
      return ui.showInformationMessage(
        'Open the beginner guide in Guided mode or project practice.',
      )
    const id =
      (typeof page === 'string' && page) ||
      project?.book || (active() && !session.complete && session.id) || 'start'
    if (!handbook) {
      handbook = ui.createWebviewPanel(
        'goDrill.handbook',
        'Go from zero',
        { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
        {
          enableScripts: true,
          localResourceRoots: [],
          retainContextWhenHidden: true,
        },
      )
      handbook.onDidDispose(() => {
        handbook = undefined
      })
      context.subscriptions.push(handbook)
    } else handbook.reveal(handbook.viewColumn, true)
    handbook.webview.html = require('./lessons/handbook').html(id)
  })
  command('check', async () => {
    if (experiments.model()) return experiments.execute()
    if (projects.currentDir()) return projects.grade()
    if (busy) return
    pending.cancel()
    await runChecks()
  })
  async function runChecks(signal) {
    if (busy || session?.complete) return
    if (!active() || !ws.isTrusted)
      return ui.showInformationMessage(
        'Start or resume a lesson in a trusted workspace first.',
      )
    const run = session,
      doc = current(),
      version = doc.version
    const source = doc.getText()
    const same = () =>
      (!signal || (!signal.aborted && isAuto())) &&
      run === session &&
      active() &&
      current() === doc &&
      doc.version === version
    if (run.checked)
      return ui.showInformationMessage(
        'Already submitted. Use Continue Course.',
      )
    let failure
    busy = true
    try {
      const ok =
        signal ||
        (await ui.showWarningMessage(
          run.assessment && run.assessment !== 'interview'
            ? 'Run this assessment with your permissions? A failed check ends this attempt and schedules review.'
            : 'Run this buffer with your permissions? Only run trusted code.',
          { modal: true },
          'Run',
        ))
      if (!ok || !same()) return
      verified = lastFeedback = undefined
      const checkedAt = Date.now()
      const late = run.deadline && checkedAt >= run.deadline
      refresh()
      if (run.assessment === 'interview') {
        run.runs = (run.runs || 0) + 1
        await save()
      } else if (!signal) await record('attempts')
      if (!same()) return
      try {
        await check(run.id, source, run.review, signal, run.reviewVersion || 1)
      } catch (error) {
        if (!same()) return
        if (run.assessment === 'interview') {
          lastFeedback = {
            run,
            doc,
            version,
            kind: 'check',
            text: 'Check failed. See test output.',
            diagnosis: {
              title: 'Test output',
              raw: error.message.slice(0, 6000),
              evidence: error.message.slice(0, 240),
            },
          }
          log.appendLine(error.message)
          await showInstructor()
          return
        }
        if (run.assessment) {
          if (
            /ENOENT|permission denied|no space left|Time limit exceeded|Cancelled/i.test(
              error.message,
            )
          ) {
            ui.showErrorMessage(
              'Check interrupted. Your assessment is still open. ' +
                error.message,
            )
            return
          }
          const state = skills()
          mastery.record(state, { kind: run.assessment, id: run.id }, false)
          await saveSkills(state)
          log.appendLine(error.message)
          log.show(true)
          await restoreLesson()
          ui.showInformationMessage(
            'Review scheduled. See Go Drill Coach output for the failing check.',
          )
          return
        }
        const lab = lesson().experiment
        if (
          lab &&
          run.mode === 'Guided' &&
          !run.review &&
          !run.observed &&
          lab.pattern.test(error.message)
        ) {
          run.observed = true
          await save()
          if (!same()) return
          failure = {
            text: 'Expected failure reproduced. ' + lab.repair,
            diagnosis: explain(error.message, source, lesson(), 2),
            line: instructor.location(error.message, doc),
          }
          lastFeedback = { run, doc, version, kind: 'check', ...failure }
          await vscode.commands.executeCommand('goDrill.show')
          return
        }
        if (signal) {
          failure = {
            diagnosis: explain(error.message, source, lesson()),
            text: 'Automatic check failed.',
            line: instructor.location(error.message, doc),
          }
          lastFeedback = { run, doc, version, kind: 'check', ...failure }
          log.appendLine(error.message)
          return
        }
        const all = history()
        const feedback = adaptive.miss(
          run,
          all[run.id],
          lesson(),
          error.message,
        )
        run.reduced = false
        await store.update('history', all)
        if (!same()) return
        await save()
        if (!same()) return
        const reveal = run.failures >= 3 && coaching.answer(run)
        const clue = run.mode === 'Guided' || reveal ? feedback : ''
        failure = {
          diagnosis: explain(error.message, source, lesson(), run.failures),
          text: clue || 'Check failed.',
          line: instructor.location(error.message, doc),
        }
        lastFeedback = { run, doc, version, kind: 'check', ...failure }
        log.appendLine(error.message)
        if (clue) log.appendLine('Coach: ' + clue)
        if (reveal) {
          log.appendLine('Worked solution · ' + lesson().title + '\n' + reveal)
        }
        await vscode.commands.executeCommand('goDrill.show')
        return
      }
      if (!same()) return
      const review = require('./lessons/review').reviewSource(source, lesson())
      verified = {
        run,
        doc,
        version,
        review,
        late,
        checkedAt,
        automatic: !!signal,
      }
      if (!signal) await showInstructor()
    } finally {
      busy = false
      refresh()
    }
  }

  command('submit', async () => {
    if (busy || !ws.isTrusted || !active() || session.complete) return
    pending.cancel()
    if (session.checked)
      return ui.showInformationMessage(
        'Already submitted. Use Continue Course.',
      )
    const result = currentPass()
    if (!result || result.submitted)
      return ui.showInformationMessage(
        'Run the current version successfully before submitting.',
      )
    const { run, doc, review, late } = result
    const source = doc.getText()
    busy = true
    try {
      refresh()
      if (run.continuous || run.mode === 'Guided') {
        if (doc.isDirty && !(await doc.save()))
          return ui.showWarningMessage('Save your attempt before continuing.')
        if (doc.getText() !== source || doc.isDirty)
          return ui.showInformationMessage(
            'The file changed while saving. Run it again.',
          )
      }
      if (currentPass() !== result) return
      if (run.assessment === 'interview')
        return await finishRound(run, true, result.checkedAt)
      if (result.automatic) await record('attempts')
      if (currentPass() !== result) return
      log.appendLine('Review · ' + lesson().title + '\n' + review)
      const all = history()
      const row = all[run.id]
      if (!run.review) row.passes++
      if (run.mode !== 'Guided' && !run.hints && !(run.failures >= 3) && !late)
        row.independent++
      if (
        !run.assessment ||
        (run.assessment === 'code' && run.review && row.reviewDue != null)
      )
        adaptive.schedule(all, lessons, run)
      await store.update('history', all)
      result.submitted = true
      if (session !== run) return
      const state = skills()
      if (run.assessment) {
        mastery.record(state, { kind: run.assessment, id: run.id }, true)
        await saveSkills(state)
        await restoreLesson()
        if (state.complete) showMap()
        ui.showInformationMessage(
          state.complete
            ? 'Mastery complete. Review your skill map.'
            : 'Independent check passed. Choose Mastery for your next check.',
        )
        return
      }
      if (state.placement.length === mastery.placement.length) {
        state.turn++
        await saveSkills(state)
      }
      if (run.continuous || run.mode === 'Guided') {
        run.checked = true
        await save()
        if (run.needsReview && session === run) {
          const [prompt, correct, wrong, why] = adaptive.question(lesson())
          if (correct) {
            const options = [correct, wrong].sort()
            const answer = await ui.showQuickPick(options, {
              title: 'Quick prediction · ' + lesson().title,
              placeHolder: prompt,
            })
            if (answer !== undefined && session === run) {
              const score = history()
              score[run.id].lastPrediction =
                answer === correct ? 'correct' : 'retry'
              await store.update('history', score)
              ui.showInformationMessage(
                (answer === correct
                  ? 'Correct. '
                  : 'Answer: ' + correct + '. ') +
                  why +
                  ' Independent review queued.',
              )
            }
          } else {
            await ui.showInputBox({
              title: 'Quick reflection · ' + lesson().title,
              prompt,
              placeHolder: 'For your own practice. Your answer is not stored.',
            })
          }
        }
        if (session === run && !run.paused) {
          const stage = journey.stage(run.id)
          const finishedStage =
            !run.review &&
            run.mode === 'Guided' &&
            all[run.id].passes === 1 &&
            stage.ids.every((id) => all[id]?.passes)
          await advance(run)
          if (finishedStage)
            ui.showInformationMessage(
              'Completed ' + stage.title + '. ' + stage.goal,
              'Stage checks',
              'Start project',
            ).then((choice) => {
              if (choice)
                vscode.commands.executeCommand(
                  choice === 'Stage checks'
                    ? 'goDrill.stageCheck'
                    : 'goDrill.startProject',
                )
            })
        }
        if (
          state.placement.length === mastery.placement.length &&
          !state.complete &&
          !session?.complete &&
          !['learn', 'wait'].includes(mastery.next(state, all).kind)
        ) {
          ui.showInformationMessage(
            'A mastery check is ready.',
            'Practice now',
          ).then((choice) => {
            if (choice) vscode.commands.executeCommand('goDrill.mastery')
          })
        }
        return
      }
      ui.showInformationMessage(
        (late ? 'Passed after time. ' : 'Checks passed. ') +
          (run.deadline
            ? 'Explain time and space complexity.'
            : 'Choose Start Lesson when ready.'),
      )
    } finally {
      busy = false
      refresh()
    }
  })
  command('help', async () => {
    if (!active()) return ui.showInformationMessage('Start a lesson first.')
    if (session.mode !== 'Guided')
      return ui.showInformationMessage('Hints are off in this mode.')
    const run = session,
      doc = current(),
      version = doc.version
    run.reduced = false
    const hints = lesson().hints
    const message = hints[run.hints++ % hints.length]
    ++revision
    clearTimeout(idle)
    clearTimeout(timer)
    lastFeedback = { run, doc, version, text: message }
    draw(message)
    await save()
    await record('hints')
    await showInstructor()
  })
  command('mentor', async (question) => {
    if (
      !active() ||
      session.mode !== 'Guided' ||
      session.reduced ||
      session.complete
    )
      return
    const run = session,
      doc = current(),
      version = doc.version
    const same = () =>
      session === run &&
      active() &&
      current() === doc &&
      doc.version === version
    const mentor = require('./lessons/mentor')
    const ask =
      typeof question === 'string' ? question.trim().slice(0, 700) : ''
    const text = await mentor.prepare(
      ui,
      lesson(),
      skills(),
      history(),
      ask,
      currentDiagnostic,
    )
    if (!text || !same()) return
    await mentor.askMentor(vscode, text, same, (answer) => {
      mentorReply = { run, doc, version, text: answer }
      refresh()
      showInstructor()
    })
  })
  function showMap() {
    log.appendLine(mastery.map(skills(), history()))
    log.show(true)
  }
  let tutoring = false
  require('./lessons/study').register(
    vscode,
    command,
    skills,
    saveSkills,
    history,
    () => session,
    active,
    async (id) => {
      if (busy || tutoring || session?.assessment || !ws.isTrusted) return
      const folder = ws.workspaceFolders?.find((f) => f.uri.scheme === 'file')
      if (!folder)
        return ui.showInformationMessage('Open a practice folder first.')
      disable()
      await store.update('beforeAssessment', session)
      await begin(
        adaptive.review(lessons.lookup(id)),
        folder.uri.fsPath,
        session,
        'code',
      )
    },
  )
  async function showDebrief(round, result) {
    const detail = interviews.debrief(round, result)
    log.appendLine(round.title + '\n' + detail)
    const action = await ui.showInformationMessage(
      'Debrief · ' + round.title,
      { modal: true, detail },
      'Compare solutions',
    )
    if (action === 'Compare solutions') {
      const content = [round.answer, round.alternative]
        .map(
          (body, i) =>
            '## Approach ' +
            (i + 1) +
            '\n\n```go\n' +
            round.signature +
            ' {' +
            body +
            '\n}\n```',
        )
        .join('\n\n')
      const doc = await ws.openTextDocument({
        language: 'markdown',
        content: '# ' + round.title + '\n\n' + detail + '\n\n' + content,
      })
      await ui.showTextDocument(doc, {
        viewColumn: vscode.ViewColumn.Beside,
        preserveFocus: true,
      })
    }
  }
  async function finishRound(run, passed, at) {
    const state = skills()
    const results = (state.interviews ||= {})
    const last = interviews.result(results[run.id], run, passed, at)
    results[run.id] = last
    await saveSkills(state)
    verified = lastFeedback = undefined
    await restoreLesson()
    await showDebrief(interviews.lookup(run.id), last)
  }
  command('endInterview', async () => {
    if (busy || session?.assessment !== 'interview') return
    const run = session
    const action = await ui.showWarningMessage(
      'End this round without a pass?',
      {
        modal: true,
        detail:
          'Your practice file stays in its folder. The debrief reveals the approach.',
      },
      'End round',
    )
    if (action !== 'End round' || run !== session || busy) return
    busy = true
    try {
      await finishRound(run, false, Date.now())
    } finally {
      busy = false
      refresh()
    }
  })
  command('interview', async () => {
    if (busy || tutoring || !ws.isTrusted) return
    if (session?.assessment === 'interview') return openSaved()
    if (session?.assessment)
      return ui.showInformationMessage(
        'Finish or leave your independent check first.',
      )
    const root = ws.workspaceFolders?.find((f) => f.uri.scheme === 'file')?.uri
      .fsPath
    if (!root)
      return ui.showInformationMessage(
        'Open a trusted local practice folder first.',
      )
    const prior = session
    const results = skills().interviews
    const pick = await ui.showQuickPick(interviews.options(results), {
      title: 'Timed interview · new problems first',
    })
    if (!pick || prior !== session || busy) return
    const round = interviews.lookup(pick.id)
    const last = results?.[round.id]
    const action = await ui.showInformationMessage(
      round.title + ' · ' + round.minutes + ' minutes',
      {
        modal: true,
        detail:
          'The clock continues through reloads. The time of the passing Run counts when you Submit. You can finish late or end early for a debrief. Your course resumes afterward.',
      },
      'Start round',
      ...(last ? ['Last debrief'] : []),
    )
    if (prior !== session || busy) return
    if (action === 'Last debrief') return showDebrief(round, last)
    if (action !== 'Start round') return
    busy = true
    try {
      disable()
      await store.update('beforeAssessment', prior)
      await begin(round, root, prior, 'interview')
    } finally {
      busy = false
      refresh()
    }
  })
  command('predict', async () => {
    const prior = session
    const learner = store.get('learner', 'Default')
    const current = () =>
      session === prior &&
      !busy &&
      learner === store.get('learner', 'Default') &&
      (!session ||
        session.complete ||
        (!session.assessment && session.mode === 'Guided'))
    if (tutoring || !current())
      return ui.showInformationMessage(
        'Finish your check or independent exercise before starting predictions.',
      )
    tutoring = true
    pending.cancel()
    try {
      await predictions.play(
        ui,
        () => skills().predictions,
        (state) => saveSkills({ ...skills(), predictions: state }),
        current,
      )
    } finally {
      tutoring = false
    }
  })
  command('mastery', async () => {
    if (session?.assessment === 'interview') return openSaved()
    if (busy || tutoring || !ws.isTrusted) return
    if (session?.assessment) {
      const action = await ui.showInformationMessage(
        'Independent exercise in progress. Run your code, then Submit.',
        'Return to exercise',
        'Leave assessment',
      )
      if (action === 'Return to exercise') return openSaved()
      if (action === 'Leave assessment') await restoreLesson()
      return
    }
    tutoring = true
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
            if (session?.id === task.id && !session.checked) return openSaved()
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
          await store.update('beforeAssessment', session)
          await begin(adaptive.review(l), folder.uri.fsPath, session, task.kind)
        },
        showMap,
      )
    } finally {
      tutoring = false
      refresh()
    }
  })
  async function restoreLesson() {
    const prior = store.get('beforeAssessment')
    session = prior
    await save()
    await store.update('beforeAssessment', undefined)
    if (prior && !prior.complete && !prior.paused) await openSaved()
    refresh()
  }
  command('progress', () => {
    const state = skills()
    log.appendLine(predictions.summary(state.predictions))
    for (const r of interviews.rounds) {
      const result = state.interviews?.[r.id]
      if (result)
        log.appendLine(
          'Interview · ' +
            r.title +
            ' · ' +
            result.onTime +
            ' on time in ' +
            result.attempts +
            ' attempts',
        )
    }
    log.appendLine(mastery.map(skills(), history()))
    log.appendLine(
      'Course · ' +
        lessons.filter((l) => history()[l.id]?.passes).length +
        ' / ' +
        lessons.length +
        ' passed',
    )
    if (session)
      log.appendLine('Current: ' + lesson().name + ' · ' + session.mode)
    const all = history()
    const pending = lessons.filter((l) => all[l.id]?.reviewDue != null)
    log.appendLine(
      'Independent reviews · ' +
        (pending.map((l) => l.title).join(', ') || 'none queued'),
    )
    for (const l of lessons) {
      const row = all[l.id]
      if (!row) continue
      const mistakes = Object.entries(row.mistakes || {})
        .map(([name, n]) => name + ' × ' + n)
        .join(', ')
      log.appendLine(
        l.name +
          ' — ' +
          row.attempts +
          ' attempts · ' +
          row.hints +
          ' hints · ' +
          row.passes +
          ' passes · ' +
          row.independent +
          ' independent' +
          (mistakes ? ' · ' + mistakes : '') +
          (row.lastPrediction ? ' · Prediction: ' + row.lastPrediction : ''),
      )
    }
    log.show(true)
  })
  require('./lessons/profiles').register(
    vscode,
    command,
    store,
    () => session,
    () =>
      !busy &&
      !tutoring &&
      !projects.grading() &&
      !session?.assessment &&
      ws.isTrusted,
    async (values, resume) => {
      disable()
      clearTimeout(idle)
      clearTimeout(timer)
      ++revision
      busy = true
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
        session = values.session
        verified = lastFeedback = undefined
      } finally {
        busy = false
        refresh()
      }
      if (session) {
        if (!session.paused) await openSaved()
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
    if (busy || tutoring || projects.grading()) return
    const prior = session
    if (
      await ui.showWarningMessage(
        'Clear coaching progress for this learner? Other profiles and practice files stay in place.',
        { modal: true },
        'Reset',
      )
    ) {
      if (busy || tutoring || projects.grading() || session !== prior) return
      disable()
      verified = lastFeedback = mentorReply = undefined
      session = undefined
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
  const clock = setInterval(() => {
    if (active() && session.deadline) refresh()
  }, 1000)
  context.subscriptions.push(
    log,
    note,
    status,
    {
      dispose() {
        disable()
        clearInterval(clock)
        clearTimeout(idle)
        clearTimeout(timer)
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
    session &&
    !interviews.lookup(session.id) &&
    !lessons.some((l) => l.id === session.id) &&
    !session.paused &&
    managed
  ) {
    ui.showInformationMessage(
      'Your saved exercise is still available. Switch to the faster five-lesson refresher?',
      'Start refresher',
    ).then((choice) => {
      if (choice) vscode.commands.executeCommand('goDrill.refresher')
    })
  }
  if (session && !session.paused && !session.complete && managed) {
    if (session.checked) advance(session)
    else openSaved()
  }
  if (managed && (!session || session.paused || session.complete))
    showInstructor().then(undefined, (e) => log.appendLine(e.message))
  return { active, instructorButtons: () => instructorButtons }
}
