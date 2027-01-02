const { randomBytes } = require('node:crypto')

function render(api) {
  const root = document.querySelector('main')
  window.addEventListener('message', ({ data: m }) => {
    root.replaceChildren()
    function send(action, value) {
      api.postMessage({ action, value, revision: m.revision })
    }
    function add(tag, text, parent = root) {
      const e = document.createElement(tag)
      if (text !== undefined) e.textContent = text
      parent.append(e)
      return e
    }
    function button(text, action, value, parent) {
      const b = add('button', text, parent)
      b.onclick = () => send(action, value)
      return b
    }
    function focus(e) {
      e.tabIndex = -1
      e.focus()
    }
    if (m.sets) {
      const title = add(
        'h1',
        m.complete
          ? 'Test score · ' + m.score + ' / 50'
          : m.start === 'audit'
            ? 'Build up to log classification'
            : 'Go practice',
      )
      focus(title)
      add(
        'p',
        m.courseCount + ' of ' + m.courseTotal + ' solved across the course',
      )
      const progress = add('progress')
      progress.max = m.courseTotal
      progress.value = m.courseCount
      progress.setAttribute('aria-label', 'All practice problems')
      function lessonButton(g, parent) {
        const b = button(g.title, 'concept', g.id, parent)
        add(
          'small',
          g.solved +
            ' / ' +
            g.total +
            ' solved' +
            (g.result === false
              ? ' · Missed on test'
              : g.result
                ? ' · Test passed'
                : ''),
          b,
        )
      }
      const current = m.groups.find((g) => g.id === m.start)
      if (current) {
        add('h2', 'Practise your lesson')
        lessonButton(current)
        for (const g of m.groups.filter((g) => g.anchor === current.id))
          lessonButton(g)
      }
      if (m.review) button('Review missed questions · ' + m.review, 'review')
      const extra = add('details')
      const packs = m.groups.filter((g) => g.anchor)
      add('summary', 'Go by Example · ' + packs.length + ' extra topics', extra)
      for (const g of packs) lessonButton(g, extra)
      const library = add('details')
      add('summary', 'Browse all ' + m.groups.length + ' topics', library)
      const search = add('input', undefined, library)
      search.placeholder = 'Find a lesson by name or number'
      search.setAttribute('aria-label', search.placeholder)
      const catalog = add('section', undefined, library)
      function listLessons() {
        catalog.replaceChildren()
        for (const g of m.groups)
          if (
            g.title
              .toLowerCase()
              .includes((search.value || '').toLowerCase().trim())
          )
            lessonButton(g, catalog)
      }
      listLessons()
      search.oninput = listLessons
      add('h2', 'Course test · ' + m.finalTotal + ' predictions')
      add(
        'p',
        m.finalScore === undefined
          ? 'One more input per lesson. Stop and resume at any time.'
          : 'Score · ' +
              m.finalScore +
              ' / ' +
              m.finalTotal +
              '. Review misses above. Retaking replaces this score.',
      )
      button(
        m.finalScore !== undefined
          ? 'Retake course test'
          : m.finalCount
            ? 'Resume · ' + m.finalCount + ' / ' + m.finalTotal
            : 'Start course test',
        'final',
      )
      add('h2', 'Foundations · 10 steps')
      add('p', m.solved + ' of 100 solved · ' + m.review + ' to review')
      add(
        'p',
        'fmt.Print displays the value inside its parentheses. Predict the output or pick the code that fills the gap. Try it in a Go editor whenever you like. Each step builds on the last. Your course progress stays separate.',
      )
      if (m.start === 'audit')
        add(
          'p',
          'For audit, start at step 5 if loops are familiar. Work up to returning a map and a rejected count, then close this tab to try your function.',
        )
      if (m.start === 'audit') button('Write audit with prompts', 'starter')

      const list = add('section')
      for (const s of m.sets) {
        const b = button(s.number + ' · ' + s.title, 'set', s.id, list)
        add(
          'small',
          s.solved +
            ' / 10 solved' +
            (m.complete ? ' · Test ' + s.score + ' / 5' : ''),
          b,
        )
      }
      add('h2', 'Mixed test · 50 questions')
      add(
        'p',
        'Five new questions per step. No hints until the end. Leave at any time and resume here.',
      )
      if (m.complete) {
        add(
          'p',
          'Missed questions are in Review. Retaking replaces this score and repeats the same questions.',
        )
        button('Retake test', 'restart')
      } else
        button(
          m.answered ? 'Resume test · ' + m.answered + ' / 50' : 'Start test',
          'test',
        )
      return
    }
    button('All steps', 'menu')
    add('small', m.heading + ' · ' + m.index + ' of ' + m.total)
    const title = add('h1', m.title)
    if (m.rule) add('p', m.rule)
    if (m.tip) add('p', m.tip)
    const bar = add('progress')
    bar.max = m.total
    bar.value = m.index - 1 + Number(!!m.feedback)
    bar.setAttribute('aria-label', 'Questions completed in this round')
    if (m.helper) add('pre', m.helper)
    if (m.kind === 'Write Go') {
      add('h2', 'Write Go')
      add('p', m.question)
      add('pre', m.signature)
      add('h2', 'Examples')
      add('pre', m.sample)
      if (m.feedback) {
        const note = add(
          'h2',
          m.feedback.correct ? 'Passed' : 'Worked example · no points',
        )
        add('pre', m.feedback.code)
        add('p', m.feedback.why)
        focus(note)
      } else {
        add(
          'p',
          'Open a scratch file, replace the TODO and choose Run experiment in the instructor. Keep this question open while you work. Your lesson stays unchanged.',
        )
        focus(title)
      }
      if (!m.feedback?.correct) button('Write in Go editor', 'editor')
      if (!m.feedback) button('Show a solution', 'reveal')
      button(m.feedback?.correct ? 'Next' : 'Skip for now', 'next')
      window.scrollTo(0, 0)
      return
    }
    if (m.kind === 'Predict')
      add('small', 'Type (empty) for no output. Quote whitespace-only results.')

    add(
      'h2',
      m.kind === 'Recall'
        ? 'Recall'
        : m.choices
          ? 'Fill ___ to print ' + m.goal
          : 'What does this print?',
    )
    add(m.kind === 'Recall' ? 'p' : 'pre', m.feedback?.code || m.question)
    if (m.feedback) {
      const f = m.feedback
      const note = add('h2', f.correct ? 'Correct' : 'Added to review')
      add('p', 'Answer · ' + f.answer)
      add('p', f.why)
      if (!f.correct) button('Try again', 'retry')
      button(m.index === m.total ? 'Finish' : 'Next', 'next')
      focus(note)
    } else {
      if (m.choices) {
        for (const option of m.choices) button(option, 'answer', option)
        focus(title)
      } else {
        const form = add('form')
        const label = add(
          'label',
          m.kind === 'Recall'
            ? 'Type a short answer.'
            : m.kind === 'Predict'
              ? 'Type the output exactly as printed.'
              : 'Type the output without quotes. Separate two results with a space.',
          form,
        )
        const field = add('input', undefined, label)
        field.required = true
        field.maxLength = 100
        field.autocomplete = 'off'
        field.spellcheck = false
        add('button', m.exam ? 'Submit answer' : 'Check', form)
        form.onsubmit = (e) => {
          e.preventDefault()
          if (field.value.trim()) send('answer', field.value)
        }
        focus(title)
      }
      if (!m.exam) button('Skip for now', 'next')
    }
    if (!m.exam && !m.kind) button('Try in Go editor', 'editor')
    window.scrollTo(0, 0)
  })
  api.postMessage({ action: 'ready' })
}

module.exports = () => {
  const nonce = randomBytes(16).toString('hex')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'">
 <style nonce="${nonce}">
 body{font:var(--vscode-font-size) var(--vscode-font-family);color:var(--vscode-foreground);line-height:1.55}
 main{max-width:640px;margin:auto;padding:1rem 0 3rem;overflow-wrap:anywhere}
 h1{font-size:1.55em}h2{font-size:1.2em}
 small{display:block;font-size:.95em}
 progress{width:100%;accent-color:var(--vscode-progressBar-background)}
 pre{white-space:pre-wrap;font-family:var(--vscode-editor-font-family);background:var(--vscode-textCodeBlock-background);padding:1em}
 summary{cursor:pointer;color:var(--vscode-textLink-foreground);padding:10px 0;font-weight:bold}
 section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr));gap:.5rem;margin:1rem 0}
 input,button{font:inherit;padding:.6em .9em;border:1px solid var(--vscode-contrastBorder,transparent);max-width:100%;box-sizing:border-box}
 input{display:block;width:100%;background:var(--vscode-input-background);color:var(--vscode-input-foreground);margin-top:.5rem}
 button{cursor:pointer;color:var(--vscode-button-foreground);background:var(--vscode-button-background);margin:.4rem .5rem .4rem 0}
 button:hover{background:var(--vscode-button-hoverBackground)}
 section button{text-align:left;background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);margin:0}
 section button:hover{background:var(--vscode-button-secondaryHoverBackground)}
 :focus-visible{outline:2px solid var(--vscode-focusBorder);outline-offset:2px}
 </style></head><body><main></main><script nonce="${nonce}">(${render.toString()})(acquireVsCodeApi())</script></body></html>`
}
