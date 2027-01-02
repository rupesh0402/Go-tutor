const vscode = require('vscode')
const createApp = require('./app/state')
const registerEditor = require('./app/editor')
const registerNavigation = require('./app/navigation')
const registerAssessments = require('./app/assessments')
const registerChecks = require('./app/checks')
const watchEditor = require('./app/events')

exports.activate = async (context) => {
  const app = await createApp(vscode, context)
  const {
    state,
    command,
    current,
    active,
    lesson,
    log,
    history,
    skills,
    store,
  } = app
  const saveSkills = async (value) => {
    await store.update('mastery', value)
    refresh()
  }
  const experiments = require('./lessons/views/experiment').register(
    vscode,
    context,
    command,
    current,
    active,
    lesson,
    () => refresh(),
    () => state.session?.mode === 'Guided' && !state.session.reduced,
  )
  const projects = require('./projects/commands').register(
    vscode,
    context,
    command,
    log,
    () => refresh(),
    history,
    skills,
    saveSkills,
  )
  require('./commands/basics')({
    ...app,
    experiments,
    refresh: () => refresh(),
  })
  require('./commands/journal')(app)
  require('./commands/practice')(app)
  require('./guide-panel')({
    vscode,
    context,
    command,
    projects,
    active,
    getSession: () => state.session,
  })

  const showTopic = require('./commands/topic')(app)
  const tools = { ...app, experiments, projects, saveSkills, showTopic }
  const editor = registerEditor(tools)
  const { refresh } = editor
  const navigation = registerNavigation({ ...tools, ...editor })
  const course = { ...tools, ...editor, ...navigation }
  const assessments = registerAssessments(course)
  const { runChecks } = registerChecks({ ...course, ...assessments })
  require('./app/topic-loop').register(course)
  watchEditor({ ...course, runChecks })
  return { active, instructorButtons: () => state.instructorButtons }
}
