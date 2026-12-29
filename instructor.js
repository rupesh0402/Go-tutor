const { randomBytes } = require('node:crypto')
const lessons = require('./lesson')

function location(message, doc) {
  const match = /(?:^|\s)(?:\.\/)?(main|age_test)\.go:(\d+)(?::\d+)?:/m.exec(
    message || '',
  )
  if (!match) return
  const line = Number(match[2])
  if (line >= 1 && line <= doc.lineCount) return line
}

function model(
  session,
  history,
  active,
  text,
  line,
  busy,
  previous,
  auto,
  project,
) {
  const count = lessons.filter((l) => history[l.id]?.passes).length
  const common = { count, total: lessons.length }
  if (project) return { ...common, ...project }
  if (session?.complete)
    return {
      ...common,
      title: 'Course complete',
      step: 'Review your progress or revisit a lesson.',
      actions: ['progress', 'start'],
    }
  if (session?.paused)
    return {
      ...common,
      title: 'Lesson paused',
      step: 'Resume when you are ready.',
      actions: ['toggle'],
      paused: true,
    }
  if (!active || !session)
    return {
      ...common,
      title: 'Go Tutor',
      step: 'Open a lesson to begin.',
      actions: [session ? 'return' : 'continue', 'progress'],
    }
  const base = lessons.lookup(session.id)
  const l = session.review ? require('./lessons/adaptive').review(base) : base
  const guided = session.mode === 'Guided' && !session.reduced
  const hello = l.id === 'hello'
  return {
    ...common,
    title: l.name,
    solution:
      session.failures >= 3
        ? require('./lessons/coaching').answer(session)
        : undefined,
    auto,
    mode: session.review ? 'Independent review' : session.mode,
    task: l.task,
    step: text || (guided ? 'Reading your code…' : l.task),
    line: guided ? line : undefined,
    concept: guided ? l.concept : undefined,
    example: guided ? l.example : undefined,
    hint:
      guided && session.hints > 0
        ? l.hints[Math.min(session.hints - 1, l.hints.length - 1)]
        : undefined,
    previous: guided ? previous : undefined,
    command:
      l.id === 'flags'
        ? 'go run . -name Ada'
        : ['invoice', 'server'].includes(l.id)
          ? 'go run .'
          : hello
            ? 'go run main.go'
            : l.id === 'table'
              ? 'go test -run TestAllowed -v'
              : 'go test -v',
    why:
      l.id === 'server'
        ? 'Try curl http://127.0.0.1:8090/hits in another terminal. Stop with Ctrl+C.'
        : ['invoice', 'flags'].includes(l.id)
          ? 'Check the printed line, then use go test -v to exercise edge cases.'
          : hello
            ? 'Compile and run once. To keep an executable, use go build -o hello . and run ./hello.'
            : l.id === 'table'
              ? 'Run your test against the supplied implementation. Submit to check whether it catches faulty versions.'
              : 'Run the package tests and see each result. This exercise defines a function, so it needs no main entry point.',
    busy,
    actions: [
      'check',
      'terminal',
      ...(session.mode === 'Guided' ? ['help'] : []),
      ...(auto === undefined ? [] : ['auto']),
      'toggle',
    ],
  }
}
function markup() {
  const n = randomBytes(16).toString('hex')
  return `<!doctype html><html lang="en"><head>
 <meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${n}'; script-src 'nonce-${n}'">
 <style nonce="${n}">
 *{box-sizing:border-box}body{padding:14px 13px 32px;color:var(--vscode-foreground);line-height:1.5;overflow-wrap:anywhere}
 header,nav{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
 header,small{color:var(--vscode-descriptionForeground);font-size:11px}
 progress{display:block;width:100%;height:5px;margin:8px 0 15px;accent-color:var(--vscode-progressBar-background)}
 h1{font-size:1.32em;line-height:1.25;margin:0 0 10px}h2{font-size:11px;letter-spacing:1px;text-transform:uppercase;margin:0 0 5px}
 section{margin-top:17px}p{margin:0 0 8px}#stepbox{padding:10px 11px;border-left:3px solid var(--vscode-focusBorder);background:var(--vscode-textBlockQuote-background)}
 #step{margin:0}code{display:block;padding:8px;font:var(--vscode-editor-font-size) var(--vscode-editor-font-family);white-space:pre-wrap;background:var(--vscode-textCodeBlock-background);margin:6px 0}
 button{cursor:pointer;font:inherit;padding:6px;border:1px solid var(--vscode-contrastBorder,transparent);border-radius:3px;background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);flex:1 1 74px}
 button:hover{background:var(--vscode-button-secondaryHoverBackground)}button:focus-visible{outline:2px solid var(--vscode-focusBorder);outline-offset:2px}
 button:first-child{flex-basis:100%;background:var(--vscode-button-background);color:var(--vscode-button-foreground)}
 button:first-child:hover{background:var(--vscode-button-hoverBackground)}button:disabled{opacity:.6}nav{margin-top:12px}
 </style></head><body>
 <header><span id="mode"></span><span id="count"></span></header><progress aria-label="Course progress"></progress>
 <h1 id="title"></h1><p id="task"></p>
 <section id="stepbox" aria-live="polite"><h2 id="label"></h2><p id="step"></p></section>
 <nav aria-label="Lesson controls"></nav>
 <section id="solutionbox" hidden><h2>Worked solution</h2><p>Compare the failing line with this version. Type the fix yourself and run the checks again.</p><code id="solution"></code></section>
 <section id="hintbox" hidden><h2>Last hint</h2><p id="hint"></p></section>
 <section id="previousbox" hidden><h2>Previous feedback</h2><small>Code changed; run and check again</small><p id="previous"></p></section>
 <section id="learn"><h2>Why it works</h2><p id="concept"></p><h2>Example</h2><code id="example"></code></section>
 <section id="commands"><h2>In your terminal</h2><small>Save your file first</small><code id="command"></code><p id="why"></p></section>
 <script nonce="${n}">
 const api=acquireVsCodeApi(), el=id=>document.getElementById(id)
 const names={gradeProject:'Grade Project',startProject:'New Attempt',check:'Run and Check',terminal:'Terminal',help:'Hint',toggle:'Stop',continue:'Continue course',return:'Return to lesson',progress:'Progress',start:'Start lesson'}
 let previous=''
 window.addEventListener('message',({data:m})=>{
  for(const id of ['title','task','step','mode','concept','example','command','why','hint','previous','solution']){
    const value=m[id]||''
    if(el(id).textContent!==value)el(id).textContent=value
  }
  el('count').textContent=m.count+' / '+m.total+' passed'
  const progress=document.querySelector('progress')
  progress.max=m.total;progress.value=m.count
  el('label').textContent=m.line?'Line '+m.line+' · Check this':'Next step'
  el('solutionbox').hidden=!m.solution;el('learn').hidden=!m.concept;el('commands').hidden=!m.command;el('hintbox').hidden=!m.hint;el('previousbox').hidden=!m.previous
  el('task').hidden=m.task===m.step||!m.task
  const nav=document.querySelector('nav'), key=m.actions.join()+m.title+m.auto
  if(previous!==key){
   previous=key;nav.replaceChildren()
   for(const action of m.actions){
    const b=document.createElement('button')
    b.textContent=action==='auto'?(m.auto?'Auto: On':'Auto: Off'):m.paused?'Resume':names[action]
    b.onclick=()=>api.postMessage(action)
    nav.append(b)
   }
  }
  for(const b of nav.children)b.disabled=!!m.busy && b.textContent!=='Auto: On'
 })
 api.postMessage('ready')
 </script></body></html>`
}
function register(vscode, context) {
  let view, state
  const send = () => {
    if (view?.visible && state) view.webview.postMessage(state)
  }
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('goDrill.instructor', {
      resolveWebviewView(v) {
        view = v
        v.webview.options = { enableScripts: true, localResourceRoots: [] }
        v.webview.onDidReceiveMessage((action) => {
          if (action === 'ready') send()
          else if (
            (!state?.busy || action === 'auto') &&
            state?.actions.includes(action)
          )
            vscode.commands.executeCommand('goDrill.' + action)
        })
        v.onDidChangeVisibility(send)
        v.onDidDispose(() => {
          if (view === v) view = undefined
        })
        v.webview.html = markup()
      },
    }),
  )
  return (value) => {
    state = value
    send()
  }
}
module.exports = { register, model, location }
