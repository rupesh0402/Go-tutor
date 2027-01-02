// Store only text the learner explicitly accepts. Keep notes out of progress exports.
module.exports = function registerJournal({ command, ui, state, store }) {
  command('journal', async () => {
    const key = 'journal:' + store.get('learner', 'Default')
    const entries = store.get(key, [])
    const choice = await ui.showQuickPick(
      [
        { label: 'Add a fix' },
        ...entries.map(({ message }, index) => ({ label: message, index })),
      ],
      { title: 'Local error journal · choose a message to recall its fix' },
    )
    if (!choice) return
    if (choice.index !== undefined) {
      const entry = entries[choice.index]
      const action = await ui.showInformationMessage(
        entry.message,
        { modal: true, detail: entry.fix },
        'Delete note',
      )
      if (action === 'Delete note') {
        const current = store.get(key, [])
        await store.update(
          key,
          current.filter((e) => e.id !== entry.id),
        )
      }
      return
    }
    async function ask(prompt, value = '') {
      return (
        await ui.showInputBox({
          prompt,
          value,
          validateInput: (text) =>
            text.trim() && text.length <= 500
              ? undefined
              : 'Enter 1 to 500 characters.',
        })
      )?.trim()
    }
    const message = await ask(
      'Review the error. Remove private details before saving locally.',
      state.currentDiagnostic?.evidence,
    )
    if (!message) return
    const fix = await ask(
      'What fixed it? Press Enter to save both lines in this workspace.',
    )
    if (!fix) return
    const entry = { id: require('node:crypto').randomUUID(), message, fix }
    await store.update(key, [entry, ...store.get(key, [])])
  })
}
