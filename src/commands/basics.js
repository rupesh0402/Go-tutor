const { sets, practice, test } = require('../content/basics')
const course = require('../lessons/learning/curriculum')
const questions = [...practice, ...course.practice]
const scoreKeys = new Set(questions.map((c) => c.key))
const byKey = new Map(
  [...questions, ...test, ...course.final].map((c) => [c.key, c]),
)
const empty = () => ({ solved: [], review: [], results: [], final: [] })
function mark(progress, c, correct) {
  if (correct) {
    if (scoreKeys.has(c.key) && !progress.solved.includes(c.key))
      progress.solved.push(c.key)
    progress.review = progress.review.filter((key) => key !== c.key)
  } else if (!progress.review.includes(c.key)) progress.review.push(c.key)
}
function record(progress, c, value, exam) {
  const correct = course.correct(c, value)
  if (!exam) mark(progress, c, correct)
  else {
    const bank = course.final.includes(c) ? course.final : test
    const results = bank === test ? progress.results : progress.final
    if (bank[results.length] !== c) throw Error('Stale test question')
    results.push(correct)
    if (results.length === bank.length)
      bank.forEach((item, i) => mark(progress, item, results[i]))
  }
  return correct
}

function session(progress, start) {
  progress.final ||= []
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
    exam = cards === test || cards === course.final
  }
  function menu() {
    const complete = progress.results.length === test.length
    const solved = new Set(progress.solved)
    const finished = progress.final.length === course.final.length
    return {
      start,
      complete,
      score: progress.results.filter(Boolean).length,
      answered: progress.results.length,
      review: progress.review.length,
      solved: practice.filter((c) => solved.has(c.key)).length,
      courseCount: questions.filter((c) => solved.has(c.key)).length,
      courseTotal: questions.length,
      finalCount: progress.final.length,
      finalTotal: course.final.length,
      finalScore: finished ? progress.final.filter(Boolean).length : undefined,
      groups: course.library.map((g, i) => ({
        id: g.id,
        title: g.title,
        track: g.track,
        anchor: g.anchor,
        solved: g.cards.filter((c) => solved.has(c.key)).length,
        total: g.cards.length,
        result: finished ? progress.final[i] : undefined,
      })),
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
      title: exam ? heading : c.title || set.title,
      kind: c.kind,
      sample: c.sample,
      signature: c.signature,
      revealed: feedback?.revealed,
      rule: exam ? undefined : c.rule || set.rule,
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
      if (action === 'concept') {
        const group = course.library.find((g) => g.id === value)
        if (group) {
          const pending = group.cards.filter(
            (c) => !progress.solved.includes(c.key),
          )
          open(pending.length ? pending : group.cards, 'Lesson practice')
        }
      }
      if (action === 'final') {
        if (progress.final.length === course.final.length) progress.final = []
        open(course.final, 'Course test', progress.final.length)
        return true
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
    if (c.task) {
      if (action === 'reveal' && !feedback)
        feedback = { revealed: true, code: c.task.solution, why: c.task.goal }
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
    if (c?.task && !exam) {
      const currentRound = round
      return require('../lessons/learning/writing').draft(c, (correct) => {
        if (
          currentRound !== round ||
          round?.[index] !== c ||
          (feedback && !feedback.revealed)
        )
          return false
        mark(progress, c, correct)
        if (correct)
          feedback = {
            correct: true,
            code: c.task.solution,
            why: 'All three cases passed. Compare your approach, then trace a new input.',
          }
        return true
      })
    }
    if (c && !exam && !c.kind)
      return require('../content/basics-scratch').scratch(c, !!feedback)
  }
  return { view, handle, editorTask }
}

function overview(progress, projects = {}) {
  const solved = new Set(progress.solved)
  const catalog = require('../projects/project').catalog
  function assessment(results, bank) {
    return {
      answered: results.length,
      total: bank.length,
      score:
        results.length === bank.length
          ? results.filter(Boolean).length
          : undefined,
    }
  }
  return {
    solved: questions.filter((c) => solved.has(c.key)).length,
    total: questions.length,
    completed: course.library.filter((g) =>
      g.cards.every((c) => solved.has(c.key)),
    ).length,
    topics: course.library.length,
    foundations: assessment(progress.results, test),
    course: assessment(progress.final || [], course.final),
    projects: catalog.filter(
      ({ id }) => projects[id]?.independent || projects[id]?.practice,
    ).length,
    projectTotal: catalog.length,
  }
}
function register({
  vscode,
  context,
  store,
  command,
  state,
  ui,
  experiments,
  refresh,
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
          if (task?.report) {
            const accept = task.report
            task.report = async (correct) => {
              if (
                panel?.view !== current ||
                state.session?.assessment ||
                key !== 'basics.v1:' + store.get('learner', 'Default') ||
                !accept(correct)
              )
                return false
              try {
                await store.update(key, progress)
                refresh?.()
              } catch {
                ui.showWarningMessage(
                  'Could not save the exercise result. Keep this tab open.',
                )
              }
              if (panel?.view === current) draw()
              return true
            }
          }
          if (task) await experiments.openPractice(task, origin)
          return
        }
        if (run.handle(message)) {
          await store.update(key, progress)
          refresh?.()
        }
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
module.exports = Object.assign(register, { empty, record, session, overview })
