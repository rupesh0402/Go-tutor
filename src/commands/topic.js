// Open a full topic lesson beside the editor before a new kind of problem.
const path = require('node:path')
const { library } = require('../lessons/handbook')

// Reading topic -> lesson file. Add a line here for each new topic.
const topics = {
  text: {
    name: 'strings',
    title: 'Strings',
    recap:
      'len counts bytes. A range loop visits one rune at a time and gives its starting byte position. In “héllo”, é takes two bytes.',
  },
}
let pages
function topicFor(id) {
  pages ||= library()
  return pages[id]?.topics?.map((t) => topics[t]).find(Boolean)
}

module.exports = function registerTopic({
  vscode,
  ui,
  command,
  store,
  log,
  state,
}) {
  const open = (name) =>
    vscode.commands.executeCommand(
      'vscode.openWith',
      vscode.Uri.file(
        path.join(__dirname, '..', 'content', 'topics', name + '.md'),
      ),
      'vscode.markdown.preview.editor',
      {
        viewColumn: vscode.ViewColumn.Beside,
        preserveFocus: true,
        preview: false,
      },
    )
  command('topic', () => {
    const name = state.session && topicFor(state.session.id)?.name
    if (
      state.session?.assessment ||
      state.session?.mode !== 'Guided' ||
      state.session.reduced ||
      !name
    )
      return ui.showInformationMessage(
        'No topic lesson for this exercise yet. Try the Beginner Guide.',
      )
    return open(name)
  })
  // Open once per topic. A failure here must never stop the lesson.
  return async function showTopic(id) {
    try {
      const name = topicFor(id)?.name
      const learner = store.get('learner', 'Default')
      const key = learner === 'Default' ? 'topicsSeen' : 'topicsSeen:' + learner
      const seen = store.get(key, [])
      if (!name || seen.includes(name)) return
      await open(name)
      await store.update(key, [...seen, name])
    } catch (e) {
      log.appendLine('Topic lesson: ' + e.message)
    }
  }
}

module.exports.topicFor = topicFor
