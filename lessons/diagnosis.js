// Keep the interaction independent of the VS Code host for headless testing.
async function diagnose(lesson, ui) {
  if (!lesson.incident || lesson.review) return true
  const { log, cause, choices } = lesson.incident
  const choice = await ui.showInformationMessage(
    'Read the log. What caused the failure?',
    { modal: true, detail: log },
    ...choices,
  )
  if (!choice) return false
  const verdict = choice === cause ? 'Correct. ' : 'Cause — ' + cause + '. '
  ui.showInformationMessage(verdict + lesson.concept)
  return true
}
module.exports = { diagnose }
