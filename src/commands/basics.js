const { sets, practice, test } = require('../content/basics')
const byKey = new Map([...practice, ...test].map((c) => [c.key, c]))
const empty = () => ({ solved: [], review: [], results: [] })
const add = (list, key) => {
  if (!list.includes(key)) list.push(key)
}

function record(progress, card, value, exam) {
  const correct = value.trim() === card.answer.trim()
  if (exam) {
    if (test[progress.results.length] !== card)
      throw Error('Stale test question')
    progress.results.push(correct)
    if (progress.results.length === test.length) {
      test.forEach((c, i) => {
        if (!progress.results[i]) add(progress.review, c.key)
      })
    }
  } else if (correct) {
    if (practice.includes(card)) add(progress.solved, card.key)
    progress.review = progress.review.filter((k) => k !== card.key)
  } else add(progress.review, card.key)
  return correct
}

function session(progress, start) {
  let round,
    feedback,
    index = 0,
    exam = false,
    heading
  function open(cards, title, offset = 0) {
    round = cards
    heading = title
    index = offset
    feedback = undefined
    exam = cards === test
  }
  function menu() {
    const complete = progress.results.length === test.length
    return {
      start,
      complete,
      score: progress.results.filter(Boolean).length,
      answered: progress.results.length,
      review: progress.review.length,
      solved: progress.solved.length,
      sets: sets.map((s, i) => ({
        ...s,
        solved: practice.filter(
          (c) => c.set === s.id && progress.solved.includes(c.key),
        ).length,
        score: complete
          ? test.filter((c, j) => c.set === s.id && progress.results[j]).length
          : undefined,
        number: i + 1,
      })),
    }
  }
  function view() {
    const c = round?.[index]
    if (!c) return menu()
    const set = sets.find((s) => s.id === c.set)
    return {
      heading,
      index: index + 1,
      total: round.length,
      exam,
      feedback,
      title: exam ? 'Mixed test' : set.title,
      rule: exam ? undefined : set.rule,
      tip: exam ? undefined : c.tip,
      helper: c.helper,
      question: c.question,
      choices: c.choices,
      goal: c.choices ? c.output : undefined,
    }
  }
  function move() {
    index++
    feedback = undefined
    if (index >= round.length) round = undefined
  }
  function handle({ action, value }) {
    if (action === 'menu') {
      round = undefined
      return
    }
    const c = round?.[index]
    if (!c) {
      if (action === 'set' && sets.some((s) => s.id === value)) {
        const all = practice.filter((x) => x.set === value)
        const left = all.filter((x) => !progress.solved.includes(x.key))
        open(left.length ? left : all, 'Practice')
      }
      if (action === 'review')
        open(
          progress.review
            .map((k) => byKey.get(k))
            .filter(Boolean)
            .reverse(),
          'Review',
        )
      if (action === 'test' && progress.results.length < test.length)
        open(test, 'Test', progress.results.length)
      if (action === 'restart' && progress.results.length === test.length) {
        progress.results = []
        open(test, 'Test')
        return true
      }
      return
    }
    if (!exam && action === 'next') {
      move()
      return
    }
    if (!exam && action === 'retry' && feedback) {
      feedback = undefined
      return
    }
    if (
      action !== 'answer' ||
      feedback ||
      typeof value !== 'string' ||
      value.length > 100 ||
      !value.trim() ||
      (c.choices && !c.choices.includes(value))
    )
      return
    const correct = record(progress, c, value, exam)
    if (exam) move()
    else
      feedback = {
        correct,
        why: c.why,
        answer: c.answer,
        code: c.code,
        output: c.output,
      }
    return true
  }
  const editorTask = () => {
    const c = round?.[index]
    if (c && !exam)
      return require('../content/basics-scratch').scratch(c, !!feedback)
  }
  return { view, handle, editorTask }
}

function register({
  vscode,
  context,
  store,
  command,
  state,
  ui,
  experiments,
  lesson,
}) {
  let panel
  command('basics', () => {
    if (state.session?.assessment)
      return ui.showInformationMessage(
        'Finish the current assessment before opening practice.',
      )
    const key = 'basics.v1:' + store.get('learner', 'Default')
    if (panel?.key === key && panel.origin === state.session?.id)
      return panel.view.reveal()
    panel?.view.dispose()
    const progress = structuredClone(store.get(key, empty()))
    const run = session(
      progress,
      state.session?.mode === 'Guided' && !state.session.review
        ? state.session.id
        : undefined,
    )
    const current = ui.createWebviewPanel(
      'goDrill.basics',
      'Practise the basics',
      vscode.ViewColumn.Beside,
      {
        enableScripts: true,
        localResourceRoots: [],
        retainContextWhenHidden: true,
      },
    )
    panel = { view: current, key, origin: state.session?.id }
    context.subscriptions.push(current)
    current.onDidDispose(() => {
      if (panel?.view === current) panel = undefined
    })
    let revision = 0,
      busy = false
    const draw = () =>
      current.webview.postMessage({ ...run.view(), revision: ++revision })
    current.webview.onDidReceiveMessage(async (message) => {
      if (current !== panel?.view || busy || !message) return
      if (message.action === 'ready') return draw()
      if (message.revision !== revision) return
      if (
        state.session?.assessment ||
        key !== 'basics.v1:' + store.get('learner', 'Default')
      )
        return current.dispose()
      busy = true
      try {
        if (message.action === 'editor' || message.action === 'starter') {
          const origin = state.session && lesson()
          const task =
            message.action === 'editor'
              ? run.editorTask()
              : origin?.id === 'audit' &&
                state.session.mode === 'Guided' &&
                !state.session.review &&
                run.view().sets &&
                require('../content/basics-scratch').starter(origin.signature)
          if (task) await experiments.openPractice(task, origin)
          return
        }
        if (run.handle(message)) await store.update(key, progress)
      } catch {
        if (['editor', 'starter'].includes(message.action))
          return ui.showWarningMessage(
            'Could not open a Go scratch file. Continue in the practice tab.',
          )
        ui.showWarningMessage(
          'Could not save practice progress. You can keep practising in this tab.',
        )
      } finally {
        busy = false
        if (panel?.view === current) draw()
      }
    })
    current.webview.html = require('../lessons/views/basics')()
  })
}
module.exports = Object.assign(register, { empty, record, session })
