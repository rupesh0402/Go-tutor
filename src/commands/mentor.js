// Copy a mentor prompt or ask a model about the current lesson.
module.exports = function register({
  vscode,
  command,
  current,
  active,
  lesson,
  skills,
  history,
  refresh,
  showInstructor,
  setReply,
  getDiagnostic,
  getSession,
}) {
  const ui = vscode.window
  command('mentor', async (question) => {
    if (
      !active() ||
      getSession().mode !== 'Guided' ||
      getSession().reduced ||
      getSession().complete
    )
      return
    const run = getSession(),
      doc = current(),
      version = doc.version
    const same = () =>
      getSession() === run &&
      active() &&
      current() === doc &&
      doc.version === version
    const mentor = require('../lessons/help/mentor')
    const ask =
      typeof question === 'string' ? question.trim().slice(0, 700) : ''
    const text = await mentor.prepare(
      ui,
      lesson(),
      skills(),
      history(),
      ask,
      getDiagnostic(),
    )
    if (!text || !same()) return
    await mentor.askMentor(vscode, text, same, (answer) => {
      setReply({ run, doc, version, text: answer })
      refresh()
      showInstructor()
    })
  })
}
