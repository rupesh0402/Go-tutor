// Run timed interview rounds and show the debrief.
const interviews = require('../lessons/learning/interviews')

module.exports = function register({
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
  clearFeedback,
  isBusy,
  setBusy,
  isTutoring,
  getSession,
}) {
  const ui = vscode.window
  const ws = vscode.workspace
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
    clearFeedback()
    await restoreLesson()
    await showDebrief(interviews.lookup(run.id), last)
  }
  command('endInterview', async () => {
    if (isBusy() || getSession()?.assessment !== 'interview') return
    const run = getSession()
    const action = await ui.showWarningMessage(
      'End this round without a pass?',
      {
        modal: true,
        detail:
          'Your practice file stays in its folder. The debrief reveals the approach.',
      },
      'End round',
    )
    if (action !== 'End round' || run !== getSession() || isBusy()) return
    setBusy(true)
    try {
      await finishRound(run, false, Date.now())
    } finally {
      setBusy(false)
      refresh()
    }
  })
  command('interview', async () => {
    if (isBusy() || isTutoring() || !ws.isTrusted) return
    if (getSession()?.assessment === 'interview') return openSaved()
    if (getSession()?.assessment)
      return ui.showInformationMessage(
        'Finish or leave your independent check first.',
      )
    const root = ws.workspaceFolders?.find((f) => f.uri.scheme === 'file')?.uri
      .fsPath
    if (!root)
      return ui.showInformationMessage(
        'Open a trusted local practice folder first.',
      )
    const prior = getSession()
    const results = skills().interviews
    const pick = await ui.showQuickPick(interviews.options(results), {
      title: 'Timed interview · new problems first',
    })
    if (!pick || prior !== getSession() || isBusy()) return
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
    if (prior !== getSession() || isBusy()) return
    if (action === 'Last debrief') return showDebrief(round, last)
    if (action !== 'Start round') return
    setBusy(true)
    try {
      disable()
      await store.update('beforeAssessment', prior)
      await begin(round, root, prior, 'interview')
    } finally {
      setBusy(false)
      refresh()
    }
  })
  return { finishRound }
}
