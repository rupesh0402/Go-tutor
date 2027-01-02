const { lessonTopic } = require('../content/topics')
const { lessons } = require('../engine')
const adaptive = require('../lessons/learning/adaptive')

function topicView(run, busy) {
  if (!run || run.assessment || run.complete || run.paused) return
  const topic = lessonTopic(run.id)
  if (!topic) return
  const intro =
    run.topicStep === 'intro' && run.mode === 'Guided' && !run.checked
  const done = run.topicStep === 'debrief' && run.checked
  if (!intro && !done) return
  const q = intro ? topic.predict : topic.check
  const answer = intro ? run.topicPrediction : run.topicAnswer
  return {
    title: intro ? topic.title : 'You passed · ' + topic.title,
    mode: intro ? 'Before you code' : 'Debrief',
    lessonKey: [run.id, run.started, run.topicStep].join('/'),
    busy,
    actions: [intro ? 'startProblem' : 'nextProblem'],
    flow: {
      intro: intro ? topic.intro : undefined,
      sections: done ? topic.debrief : [],
      review: !!run.review,
      openMistake: !!(run.hints || run.failures),
      prompt: q.prompt,
      snippet: q.snippet,
      choices: q.choices,
      feedback:
        answer &&
        (answer === q.answer ? 'Correct. ' : 'Answer · ' + q.answer + '. ') +
          q.why +
          (done && answer !== q.answer
            ? ' Review queued. Your pass is safe.'
            : ''),
    },
  }
}

function register({
  state,
  active,
  command,
  history,
  store,
  save,
  refresh,
  advance,
  ws,
  ui,
}) {
  const current = () => {
    if (state.busy || !ws.isTrusted || !active()) return
    return topicView(state.session, false)
  }
  command('startProblem', async () => {
    if (!current()?.flow.intro) return
    state.session.topicStep = 'code'
    refresh()
    await save()
  })
  command('topicAnswer', async (key, value) => {
    const view = current()
    if (
      !view ||
      key !== view.lessonKey ||
      view.flow.feedback ||
      !view.flow.choices.includes(value)
    )
      return
    const run = state.session
    if (view.flow.intro) {
      run.topicPrediction = value
      refresh()
      return save()
    }
    state.busy = true
    try {
      const all = history()
      const correct = value === lessonTopic(run.id).check.answer
      all[run.id].lastPrediction = correct ? 'correct' : 'retry'
      if (!correct)
        adaptive.schedule(all, lessons, { id: run.id, needsReview: true })
      await store.update('history', all)
      if (state.session === run) {
        run.topicAnswer = value
        await save()
      }
    } catch {
      ui.showInformationMessage(
        'Could not save the quick check. Your pass is safe. Choose Next to continue.',
      )
    } finally {
      state.busy = false
      refresh()
    }
  })
  command('nextProblem', async () => {
    const view = current()
    if (!view || view.flow.intro) return
    state.busy = true
    try {
      await advance(state.session)
    } finally {
      state.busy = false
      refresh()
    }
  })
}
module.exports = { register, topicView }
