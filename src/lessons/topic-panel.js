// Embedded by the instructor. Keep the quick check optional and keyboard operable.
module.exports = function topicPanel(el, api) {
  let last
  return (m) => {
    const box = el('topicFlow')
    const f = m.flow
    box.hidden = !f
    if (!f) {
      last = undefined
      return
    }
    const key = JSON.stringify([m.lessonKey, f.feedback])
    if (last === key) return
    last = key
    box.replaceChildren()
    function add(parent, tag, text) {
      const item = document.createElement(tag)
      if (text) item.textContent = text
      parent.append(item)
      return item
    }
    if (f.intro) {
      add(box, 'p', f.intro)
      const link = add(box, 'button', 'Full reference')
      link.onclick = () => api.postMessage('topic')
    }
    for (const [heading, body] of f.sections) {
      if (
        f.review ||
        heading === 'How it breaks' ||
        heading === 'In real code'
      ) {
        const details = add(box, 'details')
        add(details, 'summary', heading)
        details.open = !f.review && f.openMistake && heading === 'How it breaks'
        add(details, 'p', body)
      } else {
        add(box, 'h2', heading)
        add(box, 'p', body)
      }
    }
    add(box, 'h2', f.intro ? 'Predict the output' : 'Quick check · optional')
    add(box, 'p', f.prompt)
    if (f.snippet) add(box, 'code', f.snippet)
    if (f.feedback) {
      const result = add(box, 'p', f.feedback)
      result.tabIndex = -1
      result.setAttribute('role', 'status')
      result.focus()
    } else {
      const nav = add(box, 'nav')
      nav.setAttribute('aria-label', f.prompt)
      for (const answer of f.choices) {
        const b = add(nav, 'button', answer)
        b.onclick = () => api.postMessage({ topicKey: m.lessonKey, answer })
      }
    }
  }
}
