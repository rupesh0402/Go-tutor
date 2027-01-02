// Print the learner's progress report.
const { lessons } = require('../engine')
const predictions = require('../lessons/learning/predictions')
const interviews = require('../lessons/learning/interviews')
const mastery = require('../lessons/learning/mastery')

module.exports = function register({
  command,
  log,
  skills,
  history,
  lesson,
  getSession,
}) {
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
    if (getSession())
      log.appendLine('Current: ' + lesson().name + ' · ' + getSession().mode)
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
}
