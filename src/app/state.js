const course = require('../course')
const interviews = require('../lessons/learning/interviews')
const mastery = require('../lessons/learning/mastery')
const coaching = require('../lessons/help/coaching')
const adaptive = require('../lessons/learning/adaptive')
const path = require('node:path')
const { selected, lessons } = require('../engine')

module.exports = async function createApp(vscode, context) {
  const { window: ui, workspace: ws } = vscode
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
      ? require('../checkpoint')(
          context.workspaceState,
          '/home/coder/state/go-tutor.json',
          root,
        )
      : context.workspaceState
  // Each activation has its own live session. Async work compares against
  // this object after awaiting editor input or a Go process.
  const state = {
    session: managed
      ? await course.ensureLesson(root, store)
      : store.get('session'),
    busy: false,
    tutoring: false,
    revision: 0,
    instructorButtons: [],
    idle: undefined,
    timer: undefined,
    autoRoot: undefined,
    verified: undefined,
    previousSolution: undefined,
    lastFeedback: undefined,
    mentorReply: undefined,
    currentDiagnostic: undefined,
    lessonActive: undefined,
    canSubmit: undefined,
  }
  const log = ui.createOutputChannel('Go Drill Coach')
  const current = () => ui.activeTextEditor?.document
  const active = () => selected(state.session, current()?.uri.toString())
  const lesson = () => {
    const base =
      lessons.lookup(state.session?.id) || interviews.lookup(state.session?.id)
    return state.session?.review
      ? adaptive.review(base, state.session.reviewVersion || 1)
      : base
  }
  const save = () => store.update('session', state.session)
  const history = () => store.get('history', {})
  const skills = () => store.get('mastery', mastery.initial())
  const remaining = () =>
    Math.max(0, Math.ceil((state.session.deadline - Date.now()) / 1000))
  const record = async (key) => {
    const all = history()
    const row = (all[state.session.id] ||= {
      attempts: 0,
      hints: 0,
      passes: 0,
      independent: 0,
    })
    row[key]++
    await store.update('history', all)
  }
  function currentPass() {
    return state.verified &&
      state.verified.run === state.session &&
      state.verified.doc === current() &&
      state.verified.version === current().version &&
      active()
      ? state.verified
      : undefined
  }
  const pending = coaching.scheduler()
  const canAuto = () =>
    active() &&
    state.session.topicStep !== 'intro' &&
    ws.isTrusted &&
    !!state.session.root &&
    !(lesson()?.experiment && !state.session.observed) &&
    coaching.eligible(
      state.session,
      current().uri.fsPath,
      state.session.root,
      ws.isTrusted,
    ) &&
    ws.getWorkspaceFolder(current().uri)?.uri.fsPath === state.session.root
  const isAuto = () =>
    !!state.autoRoot && canAuto() && state.autoRoot === state.session.root
  function disable() {
    state.autoRoot = undefined
    pending.cancel()
  }
  function command(name, fn) {
    context.subscriptions.push(
      vscode.commands.registerCommand('goDrill.' + name, fn),
    )
  }

  return {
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
    remaining,
    record,
    currentPass,
    pending,
    canAuto,
    isAuto,
    disable,
    command,
  }
}
