const path = require('node:path')
const { explain } = require('./explain')

// Listen only to the lesson terminals we created and only to simple Go commands.
// Keep a bounded diagnostic in memory. Never log the terminal transcript.
function commandOf(execution) {
  const command = execution.commandLine?.value?.trim() || ''
  return /^go\s+(run|test|build|vet)(?:\s+[\w./=-]+)*$/.exec(command)?.[1]
}
function diagnosis(command, lesson, { wrongFolder, dirty, failed, output }) {
  if (wrongFolder)
    return 'This terminal is in another folder. Use Practice → Terminal to reopen the current lesson folder.'
  if (dirty)
    return 'The terminal saw the last saved file. Save the editor, then repeat the command. Run and Check grades the open buffer.'
  if (!failed) return
  if (
    command === 'run' &&
    !['hello', 'invoice', 'server', 'flags'].includes(lesson.id)
  )
    return 'This exercise defines a function for the tests. Save, then run go test -v in the lesson folder.'
  const d = explain(output, '', lesson)
  return [d.title, d.meaning, d.fix].join(' ')
}
function watch(ui, context, activeLesson, show) {
  const owned = new WeakMap(),
    streams = new WeakMap()
  if (
    ui.onDidStartTerminalShellExecution &&
    ui.onDidEndTerminalShellExecution
  ) {
    context.subscriptions.push(
      ui.onDidStartTerminalShellExecution(({ execution, terminal }) => {
        const origin = owned.get(terminal)
        const active = activeLesson()
        const command = commandOf(execution)
        if (!origin || !active || !command) return
        const wrongFolder =
          origin !== active.doc.uri.toString() ||
          (execution.cwd &&
            path.relative(
              execution.cwd.fsPath,
              path.dirname(active.doc.uri.fsPath),
            ) !== '')
        const dirty = active.doc.isDirty
        const read = async () => {
          let output = ''
          for await (const chunk of execution.read())
            output = (output + chunk).slice(-8192)
          return output
        }
        streams.set(execution, {
          active,
          command,
          wrongFolder,
          dirty,
          output: read().catch(() => ''),
        })
      }),
      ui.onDidEndTerminalShellExecution(async ({ execution, exitCode }) => {
        const call = streams.get(execution)
        if (!call) return
        streams.delete(execution)
        const output = await call.output
        const now = activeLesson()
        if (
          !now ||
          now.run !== call.active.run ||
          now.doc !== call.active.doc ||
          now.doc.version !== call.active.version
        )
          return
        const note = diagnosis(call.command, now.lesson, {
          wrongFolder: call.wrongFolder,
          dirty: call.dirty,
          failed: typeof exitCode === 'number' && exitCode !== 0,
          output,
        })
        if (note) show(note)
      }),
    )
  }
  return (terminal, doc) => owned.set(terminal, doc.uri.toString())
}
module.exports = { watch, diagnosis, commandOf }
