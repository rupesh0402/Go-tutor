const mastery = require('../lessons/learning/mastery')
const journey = require('../lessons/learning/journey')
const { explain } = require('../lessons/help/explain')
const coaching = require('../lessons/help/coaching')
const adaptive = require('../lessons/learning/adaptive')
const instructor = require('../instructor')
const { lessons, check } = require('../engine')

module.exports = function registerChecks({
  vscode,
  ui,
  ws,
  state,
  store,
  log,
  current,
  active,
  lesson,
  save,
  history,
  skills,
  saveSkills,
  record,
  currentPass,
  pending,
  isAuto,
  command,
  refresh,
  showInstructor,
  projects,
  experiments,
  advance,
  showMap,
  restoreLesson,
  finishRound,
}) {
  command('check', async () => {
    if (experiments.model()) return experiments.execute()
    if (projects.currentDir()) return projects.grade()
    if (state.busy) return
    pending.cancel()
    await runChecks()
  })
  async function runChecks(signal) {
    if (state.busy || state.session?.complete) return
    if (!active() || !ws.isTrusted)
      return ui.showInformationMessage(
        'Start or resume a lesson in a trusted workspace first.',
      )
    const run = state.session,
      doc = current(),
      version = doc.version
    const source = doc.getText()
    const same = () =>
      (!signal || (!signal.aborted && isAuto())) &&
      run === state.session &&
      active() &&
      current() === doc &&
      doc.version === version
    if (run.checked)
      return ui.showInformationMessage(
        'Already submitted. Use Continue Course.',
      )
    let failure
    state.busy = true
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
      state.verified = state.lastFeedback = undefined
      if (run.topicStep === 'intro') run.topicStep = 'code'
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
          state.lastFeedback = {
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
          const progress = skills()
          mastery.record(progress, { kind: run.assessment, id: run.id }, false)
          await saveSkills(progress)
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
          state.lastFeedback = { run, doc, version, kind: 'check', ...failure }
          await vscode.commands.executeCommand('goDrill.show')
          return
        }
        if (signal) {
          failure = {
            diagnosis: explain(error.message, source, lesson()),
            text: 'Automatic check failed.',
            line: instructor.location(error.message, doc),
          }
          state.lastFeedback = { run, doc, version, kind: 'check', ...failure }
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
        state.lastFeedback = { run, doc, version, kind: 'check', ...failure }
        log.appendLine(error.message)
        if (clue) log.appendLine('Coach: ' + clue)
        if (reveal) {
          log.appendLine('Worked solution · ' + lesson().title + '\n' + reveal)
        }
        await vscode.commands.executeCommand('goDrill.show')
        return
      }
      if (!same()) return
      const review = require('../lessons/learning/review').reviewSource(
        source,
        lesson(),
      )
      state.verified = {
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
      state.busy = false
      refresh()
    }
  }

  command('submit', async () => {
    if (state.busy || !ws.isTrusted || !active() || state.session.complete)
      return
    pending.cancel()
    if (state.session.checked)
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
    state.busy = true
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
      if (state.session !== run) return
      const progress = skills()
      if (run.assessment) {
        mastery.record(progress, { kind: run.assessment, id: run.id }, true)
        await saveSkills(progress)
        await restoreLesson()
        if (progress.complete) showMap()
        ui.showInformationMessage(
          progress.complete
            ? 'Mastery complete. Review your skill map.'
            : 'Independent check passed. Choose Mastery for your next check.',
        )
        return
      }
      if (progress.placement.length === mastery.placement.length) {
        progress.turn++
        await saveSkills(progress)
      }
      if (run.continuous || run.mode === 'Guided') {
        run.checked = true
        if (require('../content/topics').lessonTopic(run.id)) {
          run.topicStep = 'debrief'
          await save()
          refresh()
          await showInstructor()
          return
        }
        await save()
        if (run.needsReview && state.session === run) {
          const [prompt, correct, wrong, why] = adaptive.question(lesson())
          if (correct) {
            const options = [correct, wrong].sort()
            const answer = await ui.showQuickPick(options, {
              title: 'Quick prediction · ' + lesson().title,
              placeHolder: prompt,
            })
            if (answer !== undefined && state.session === run) {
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
        if (state.session === run && !run.paused) {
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
          progress.placement.length === mastery.placement.length &&
          !progress.complete &&
          !state.session?.complete &&
          !['learn', 'wait'].includes(mastery.next(progress, all).kind)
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
      state.busy = false
      refresh()
    }
  })

  return { runChecks }
}
