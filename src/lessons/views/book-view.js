// Shared by the editor panel, the offline tutor and the printable workbook.
function read(entries, initial) {
  const byId = (id) => document.getElementById(id)
  const all = Object.values(entries)
  const exercises = all.filter((item) => item.hint)
  const editor = window.acquireVsCodeApi?.()
  const initialHash = location.hash.slice(1)
  const home = Object.hasOwn(entries, initialHash) ? initialHash : initial
  const main = byId('reading')
  const history = []
  let current
  function add(parent, tag, value, style) {
    const el = document.createElement(tag)
    if (value != null) el.textContent = value
    if (style) el.className = style
    parent.append(el)
    return el
  }
  function link(parent, label, id, topic, active = false) {
    const button = add(parent, 'button', label)
    if (active) button.setAttribute('aria-current', 'page')
    button.onclick = () => go(id, topic)
  }
  function code(parent, text) {
    add(parent, 'pre', text)
    const button = add(parent, 'button', 'Copy')
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(text)
        button.textContent = 'Copied'
      } catch {
        button.textContent = 'Select the text to copy'
      }
    }
  }
  function saved() {
    try {
      const data = JSON.parse(localStorage.getItem('go-guide-progress'))
      if (data && typeof data === 'object' && !Array.isArray(data)) return data
    } catch {
      // Keep the guide usable if storage is blocked or corrupt.
    }
    return {}
  }
  let progress = saved()
  window.addEventListener?.('storage', (event) => {
    if (event.key && event.key !== 'go-guide-progress') return
    progress = saved()
    showProgress()
    for (const box of main.querySelectorAll('input[type="checkbox"]'))
      box.checked = Boolean(progress[current.id]?.[box.name])
  })
  function showProgress() {
    const solved = exercises.filter((p) => progress[p.id]?.solved)
    const later = exercises.filter((p) => progress[p.id]?.later)
    byId('solved').textContent =
      solved.length + ' of ' + exercises.length + ' solved'
    byId('review-count').textContent = 'Review later (' + later.length + ')'
    const list = byId('review-list')
    list.replaceChildren()
    if (!later.length)
      add(
        list,
        'p',
        'Mark an interview question or bug hunt for review to find it here.',
      )
    for (const item of later) link(list, item.title, item.id)
  }
  function mark(parent, id, key, label) {
    const row = add(parent, 'label', null, 'mark')
    const box = add(row, 'input')
    box.type = 'checkbox'
    box.name = key
    box.checked = Boolean(progress[id]?.[key])
    add(row, 'span', label)
    box.onchange = () => {
      progress[id] = { ...progress[id], [key]: box.checked }
      showProgress()
      try {
        localStorage.setItem('go-guide-progress', JSON.stringify(progress))
      } catch {
        byId('storage-note').hidden = false
      }
    }
  }
  function list(parent, items) {
    const ol = add(parent, 'ol')
    for (const step of items) add(ol, 'li', step)
  }
  function quiz(question, answer) {
    const box = add(main, 'section', null, 'quiz')
    add(box, 'h3', 'Predict before you run')
    add(box, 'p', question)
    if (answer) {
      const reveal = add(box, 'details')
      add(reveal, 'summary', 'Check your thinking')
      add(reveal, 'p', answer)
    }
  }
  function example(item) {
    add(main, 'h3', 'Try this in a separate main.go')
    code(main, item.program.trim())
    add(main, 'h3', 'What it prints')
    add(main, 'pre', item.output || '(no output)', 'output')
  }
  function contents() {
    const query = byId('search').value.toLowerCase().trim()
    const results = byId('results')
    results.replaceChildren()
    let count = 0
    for (const group of [
      'Cheatsheet',
      'Interview',
      'Spot the bug',
      'Basics',
      'Lessons',
      'Projects',
    ]) {
      const matches = all.filter(
        (p) =>
          p.group === group &&
          JSON.stringify(Object.values(p)).toLowerCase().includes(query),
      )
      if (!matches.length) continue
      count += matches.length
      add(results, 'h2', group)
      for (const p of matches)
        link(results, p.title, p.id, undefined, p.id === current.id)
    }
    if (!count)
      add(
        results,
        'p',
        'No pages found. Try a shorter name or a symbol like :=.',
      )
  }
  function go(id, topic, back = false) {
    const item = entries[id]
    const topics = item.topics
    topic = topic || topics?.[0] || id
    if (!back && current && (id !== current.id || topic !== current.topic))
      history.push(current)
    current = { id, topic }
    byId('back').disabled = !history.length
    byId('home').hidden = id === home && topic === (topics?.[0] || id)
    byId('index').open = false
    byId('review').open = false
    main.replaceChildren()
    const group = all.filter((p) => p.group === item.group)
    const position = group.indexOf(item)
    add(
      main,
      'small',
      item.group + '   /   ' + (position + 1) + ' of ' + group.length,
    )
    add(main, 'h1', item.title)
    if (topics) {
      if (item.signature) add(main, 'pre', item.signature, 'signature')
      add(main, 'p', item.task)
      add(main, 'p', item.steps[0], 'plan')
      add(main, 'h2', 'What to learn here')
      const nav = add(main, 'nav')
      for (const t of topics) link(nav, entries[t].title, id, t, t === topic)
    }
    if (item.rows) {
      const names = add(main, 'nav')
      for (const p of group)
        link(names, p.title.split('· ')[1], p.id, undefined, p === item)
      for (const [question, snippet] of item.rows) {
        add(main, 'h3', question)
        code(main, snippet)
      }
      add(main, 'p', item.trap, 'trap')
      example(item)
      main.focus({ preventScroll: true })
      window.scrollTo(0, 0)
      return
    }
    if (item.hint) {
      add(main, 'p', item.task, 'plan')
      if (item.level) add(main, 'p', 'Level: ' + item.level)
      if (item.starter) code(main, item.starter.trim())
      if (editor) {
        const button = add(main, 'button', 'Practice this')
        button.onclick = () =>
          editor.postMessage({ type: 'practice', id: item.id })
        add(
          main,
          'p',
          'Edit main.go, save it and run go test in the practice terminal.',
        )
      } else {
        add(
          main,
          'p',
          'From the Go Tutor repository, create a practice folder.',
        )
        code(main, 'npm run practice -- ' + item.id)
        add(
          main,
          'p',
          'Edit practice-' +
            item.id +
            '/main.go and run go test in that folder.',
        )
      }
      mark(main, item.id, 'solved', 'Solved')
      mark(main, item.id, 'later', 'Review later')
      add(main, 'p', 'Write your own answer first, then compare.')
      for (const [label, tag, text] of [
        ['Hint', 'p', item.hint],
        ['Solution', 'pre', item.program],
        ['Expected output', 'pre', item.output],
      ]) {
        const box = add(main, 'details')
        add(box, 'summary', label)
        if (label === 'Solution') code(box, text.trim())
        else add(box, tag, text)
      }
      const nav = add(main, 'footer')
      for (const p of group) link(nav, p.title, p.id, undefined, p === item)
      main.focus({ preventScroll: true })
      window.scrollTo(0, 0)
      return
    }
    const chapter = entries[topic]
    if (topics) add(main, 'h2', chapter.title)
    add(main, 'p', chapter.intro)
    example(chapter)
    add(main, 'h3', 'Follow the values')
    list(main, chapter.steps)
    add(main, 'h3', 'Syntax and useful operations')
    const dl = add(main, 'dl')
    for (const [syntax, meaning] of chapter.calls) {
      add(add(dl, 'dt'), 'code', syntax)
      add(dl, 'dd', meaning)
    }
    add(main, 'p', chapter.trap, 'trap')
    quiz(chapter.question, chapter.answer)
    if (topics) {
      add(main, 'h2', 'Now try your task')
      if (item.intro) add(main, 'p', item.intro)
      if (item.program) example(item)
      list(main, item.steps.slice(1))
      if (item.refs?.length) {
        add(main, 'h3', 'Quick reference')
        for (const other of item.refs) link(main, entries[other].title, other)
      }
      if (item.recap) {
        add(main, 'h3', 'Beginner lessons complete? Review before you move on')
        for (const p of all.filter((p) => p.group === 'Cheatsheet'))
          link(main, p.title, p.id)
      }
      quiz(item.question, item.answer)
      const next = topics[topics.indexOf(topic) + 1]
      if (next) link(main, 'Read next · ' + entries[next].title, id, next)
      if (item.related.length) {
        add(main, 'h3', 'Review earlier lessons')
        for (const other of item.related)
          link(main, entries[other].title, other)
      }
    } else {
      const practice = all.filter((p) => p.topics?.[0] === id)
      if (practice.length) {
        add(main, 'h3', 'Use this idea')
        for (const p of practice) link(main, p.title, p.id)
      }
    }
    const footer = add(main, 'footer')
    if (position)
      link(footer, '← ' + group[position - 1].title, group[position - 1].id)
    if (group[position + 1])
      link(footer, group[position + 1].title + ' →', group[position + 1].id)
    main.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
  byId('back').onclick = () => {
    const prev = history.pop()
    if (prev) go(prev.id, prev.topic, true)
  }
  byId('home').onclick = () => go(home)
  byId('first').onclick = () => go('start')
  byId('cheats').onclick = () => go('cheat-types')
  byId('interview').onclick = () => go('iv-evenodd')
  byId('bugs').onclick = () => go('bug-nilmap')
  byId('search').oninput = contents
  byId('index').ontoggle = () => {
    if (byId('index').open) {
      contents()
      byId('search').focus()
    }
  }
  showProgress()
  go(home)
}
function page(token, source, target) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${token}'; script-src 'nonce-${token}'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Go from zero · Beginner guide</title>
<style nonce="${token}">
:root{color-scheme:light dark;--bg:#f9faf6;--ink:#1a343a;--accent:#00675c;--line:#c9d8d3;--tint:#e4f3ec;--warn:#b4561b}
@media(prefers-color-scheme:dark){:root{--bg:#142124;--ink:#e5efed;--accent:#78dfc9;--line:#405655;--tint:#1c3637;--warn:#ffb379}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:1rem/1.6 system-ui,sans-serif;overflow-wrap:anywhere}
header,main{max-width:48rem;margin:auto;padding:1rem clamp(.9rem,4vw,2rem)}
header,nav,footer{display:flex;gap:.4rem;align-items:center;flex-wrap:wrap}
header{border-bottom:1px solid var(--line)}
strong{margin-right:auto;font-size:1.1rem}
button,input,summary{font:inherit;font-size:.93rem;border-radius:.45rem;cursor:pointer;color:var(--accent);font-weight:600}
button,input{border:1px solid var(--line);background:transparent;padding:.38rem .7rem;max-width:100%;text-align:left}
button:hover{background:var(--tint)}button[aria-current]{background:var(--accent);color:var(--bg)}
button:disabled{opacity:.55;cursor:default}
button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid var(--warn);outline-offset:2px}
#search{width:100%;cursor:text;font-weight:400;margin:.6rem 0}
#results{max-height:48vh;overflow:auto}#results button{display:block;width:100%;border:0}
#progress{display:flex;gap:.4rem 1rem;flex-wrap:wrap;align-items:baseline;width:100%;background:var(--tint);padding:.55rem .8rem;border-radius:.45rem}
#solved{font-weight:600}#review[open]{flex-basis:100%}#review-list{margin-top:.4rem;max-height:35vh;overflow:auto}
#review-list p{margin:0}#index{width:100%}main{outline:none;padding-bottom:3rem}
small,strong,dt{color:var(--accent)}small{font-weight:700;letter-spacing:.08em;text-transform:uppercase}
h1,h2,h3{line-height:1.22;letter-spacing:-.02em}
h1{font-size:clamp(1.6rem,5vw,2.2rem);margin:.4rem 0 1rem}
h2{font-size:1.35rem;margin:1.75rem 0 .7rem}
h3{font-size:1.05rem;margin:1.35rem 0 .5rem}
pre,code{font:.94rem/1.55 var(--vscode-editor-font-family,ui-monospace),monospace;white-space:pre-wrap;tab-size:4}
pre{background:#0c282e;color:#d6fff3;border-radius:.55rem;margin:.5rem 0;padding:.9rem}
.output,.signature,.plan,.quiz{color:var(--ink);background:var(--tint);border-radius:.55rem;padding:.85rem 1rem}
.quiz{margin-bottom:1rem}.quiz h3{margin-top:0}.quiz p{margin:.5rem 0}
.trap{padding-left:1rem;border-left:3px solid var(--warn)}
.mark{display:inline-flex;gap:.4rem;margin:0 1rem .8rem 0;align-items:center}
ol{padding-left:1.6rem}li{padding:.25rem 0}li::marker{color:var(--accent);font-weight:bold}
dt{font-weight:bold}dd{margin:0 0 .7rem}
footer{margin-top:2rem;border-top:1px solid var(--line);padding-top:1rem;justify-content:space-between}
main>button{margin:.2rem .3rem .2rem 0}
@media print{header,button{display:none}pre{color:black;background:white;border:1px solid}body{color:black;background:white}}
</style></head><body>
<header><strong>Go from zero</strong>
<button id="back">Back</button><button id="home">Return to opening page</button><button id="first">Start at page one</button><button id="cheats">Cheatsheet</button><button id="interview">Interview practice</button><button id="bugs">Spot the bug</button>
<div id="progress"><span id="solved" role="status"></span>
<details id="review"><summary id="review-count"></summary><nav id="review-list" aria-label="Review later"></nav></details>
<span id="storage-note" hidden>Progress is available only until you close or reload this page.</span></div>
<details id="index"><summary>Find a topic, lesson or project</summary>
<input id="search" type="search" aria-label="Search the guide" placeholder="Try append, maps or a project name">
<div id="results"></div></details></header>
<main id="reading" tabindex="-1"></main>
<script nonce="${token}">(${read.toString()})(${source},${target})</script></body></html>`
}
module.exports = { page }
