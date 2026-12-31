const { randomBytes } = require('node:crypto')
const lessons = require('./lesson')
const journey = require('./lessons/journey')
const visuals = require('./lessons/visuals')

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
  diagnosis,
  mastery,
) {
  const count = lessons.filter((l) => history[l.id]?.passes).length
  const common = { count, total: lessons.length, mastery }
  if (project) return { ...common, ...project }
  if (session?.complete)
    return {
      ...common,
      title: mastery?.complete ? 'Mastery complete' : 'Coding path complete',
      step: mastery?.complete
        ? 'Review your progress or revisit a lesson.'
        : 'Choose Mastery for independent checks and the final assessment.',
      actions: [
        'mastery',
        'startProject',
        'portfolio',
        'profiles',
        'browse',
        'progress',
        'start',
      ],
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
      actions: [
        session ? 'return' : 'continue',
        'mastery',
        'browse',
        'startProject',
        'portfolio',
        'profiles',
        'progress',
      ],
    }
  const base = lessons.lookup(session.id)
  const l = session.review
    ? require('./lessons/adaptive').review(base, session.reviewVersion || 1)
    : base
  const guided = session.mode === 'Guided' && !session.reduced
  const hello = l.id === 'hello'
  return {
    ...common,
    title: l.name,
    stage:
      'Stage ' + journey.stage(l.id).index + ' · ' + journey.stage(l.id).title,
    scene: guided ? visuals.preferred(l.id) : undefined,
    discussion: guided
      ? { id: l.id, key: l.id + '/' + session.started }
      : undefined,
    diagnosis,
    alternative:
      session.failures >= 3 && !session.review
        ? require('./lessons/alternatives')[l.id]
        : undefined,
    trace: guided ? require('./lessons/guide').guide(l, history) : undefined,
    solution:
      session.failures >= 3
        ? require('./lessons/coaching').answer({
            ...session,
            reviewVersion: session.reviewVersion || 1,
          })
        : undefined,
    auto,
    mode:
      session.assessment === 'practical'
        ? 'Final practical'
        : session.assessment
          ? 'Independent coding check'
          : session.review
            ? 'Independent review'
            : session.mode,
    task:
      session.observed && l.experiment
        ? l.signature + ' · ' + l.experiment.repair
        : l.task,
    step: text || (guided ? 'Reading your code…' : l.task),
    line: guided ? line : undefined,
    concept: guided ? l.concept : undefined,
    example: guided
      ? session.observed && l.experiment
        ? 'Reproduce the edge case after the repair.'
        : l.example
      : undefined,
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
      'mastery',
      'progress',
      ...(session.failures >= 3 ? ['compare'] : []),
      'terminal',
      ...(guided
        ? [
            'explainLine',
            'experiment',
            'reviewBasics',
            'explainTerminal',
            'glossary',
            'setupCheck',
            'path',
            'stageCheck',
          ]
        : []),
      ...(session.generated && require('./lessons/practice').practice(l.id)
        ? ['lab']
        : []),
      ...(session.mode === 'Guided' ? ['help'] : []),
      ...(auto === undefined ? [] : ['auto']),
      'toggle',
      'browse',
      'startProject',
      'portfolio',
      'profiles',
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
 #responses{display:grid;gap:5px}#responses button{text-align:left}#responses button:last-child:not(:only-child){background:transparent;color:var(--vscode-textLink-foreground)}
 #step{white-space:pre-wrap;margin:0}code{display:block;padding:8px;font:var(--vscode-editor-font-size) var(--vscode-editor-font-family);white-space:pre-wrap;background:var(--vscode-textCodeBlock-background);margin:6px 0}
 button{cursor:pointer;font:inherit;padding:6px;border:1px solid var(--vscode-contrastBorder,transparent);border-radius:3px;background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);flex:1 1 74px}
 button:hover{background:var(--vscode-button-secondaryHoverBackground)}button:focus-visible{outline:2px solid var(--vscode-focusBorder);outline-offset:2px}
 button:first-child{flex-basis:100%;background:var(--vscode-button-background);color:var(--vscode-button-foreground)}
 button:first-child:hover{background:var(--vscode-button-hoverBackground)}button:disabled{opacity:.6}nav{margin-top:12px}
 [hidden]{display:none!important}
 #dock{position:sticky;top:0;z-index:1;background:var(--vscode-sideBar-background,var(--vscode-editor-background));padding:5px 0}
 #dock button{width:100%}
 #tabs{display:flex;gap:4px;margin:10px 0}
 #tabs button{flex:1;background:transparent;color:inherit;border-bottom:2px solid transparent}
 #tabs button[aria-pressed=true]{border-bottom-color:var(--vscode-focusBorder);font-weight:bold}
 #save{color:var(--vscode-editorWarning-foreground)}
 #scene{width:100%;padding:6px;background:var(--vscode-dropdown-background);color:var(--vscode-dropdown-foreground)}
 .large,.large code{font-size:110%}.larger,.larger code{font-size:120%}
 #scores,#stages p{white-space:pre-line}
 #picture{min-height:6em}
 summary{cursor:pointer}
 @media(forced-colors:active){button,select{border:1px solid ButtonText}#tabs button[aria-pressed=true]{outline:2px solid Highlight}}
 </style></head><body>
 <header><span id="mode"></span><span id="count"></span></header><progress aria-label="Course progress"></progress>
 <small id="stage"></small> <small id="level"></small>
 <div id="dock"></div>
 <small id="save" role="status"></small>
 <h1 id="title"></h1><p id="task"></p>
 <div id="tabs" role="group" aria-label="Instructor section"><button id="tab-learn">Learn</button><button id="tab-practice">Practice</button><button id="tab-review">Review</button><button id="font" aria-label="Cycle text size">Aa</button></div>
 <nav aria-label="Lesson controls"></nav>
 <section id="dashboard" hidden><h2>Your next session</h2><p id="advice"></p><p id="scores"></p><h2>Learning path</h2><div id="stages"></div></section>
 <details id="visual" hidden><summary>Visualize execution</summary><p>Illustration of one possible run. Your program can behave differently.</p>
 <select id="scene" aria-label="Illustration"></select><code id="picture" aria-live="polite"></code><p id="number"></p>
 <button id="prev">Previous</button> <button id="play">Play</button> <button id="next">Next</button> <button id="rewind">Reset</button></details>
 <section id="trace" hidden><h2>Lesson walkthrough</h2><code id="diagram"></code><p id="caption"></p><button id="back">Back</button> <button id="forward">Next</button></section>
 <section id="discussion" hidden aria-live="polite">
 <h2 id="phase"></h2><p id="question"></p><p id="probe"></p><div id="responses"></div>
 </section>
 <section id="stepbox" aria-live="polite"><h2 id="label"></h2><p id="step"></p></section>
 <section id="explain" hidden>
 <h2 id="errorTitle"></h2><small id="where"></small><code id="evidence"></code>
 <p id="meaning"></p><h2>What to try</h2><p id="fix"></p>
 <code id="sample"></code><code id="guide"></code>
 <details><summary>Compiler and test output</summary><code id="raw"></code></details>
 </section>
 <section id="solutionbox" hidden><h2>Worked solution</h2><p>Compare the failing line with this version. Type the fix yourself and run the checks again.</p><code id="solution"></code></section>
 <details id="second" hidden><summary>Compare a second approach</summary><p id="reason"></p><code id="alternate"></code></details>
 <section id="hintbox" hidden><h2>Last hint</h2><p id="hint"></p></section>
 <section id="previousbox" hidden><h2>Previous feedback</h2><small>Code changed; run and check again</small><p id="previous"></p></section>
 <section id="learn"><h2>Why it works</h2><p id="concept"></p><h2>Example</h2><code id="example"></code></section>
 <section id="commands"><h2>In your terminal</h2><small>Save your file first</small><code id="command"></code><p id="why"></p></section>
 <script nonce="${n}">
 const api=acquireVsCodeApi(), el=id=>document.getElementById(id)
 const panel=(${require('./lessons/panel').toString()})(el,${JSON.stringify(visuals.scenes)})
 const names={profiles:'Learner profiles',portfolio:'Ledger and tickets',stageCheck:'Stage checks',path:'Choose path',glossary:'Glossary',setupCheck:'Setup check',experiment:'Experiment',runExperiment:'Run experiment',explainLine:'Explain this line',reviewBasics:'Review basics',mastery:'Mastery',compare:"Compare code",lab:"Lab guide",browse:"Browse course",gradeProject:'Grade Project',startProject:'Start Project',check:'Run and Check',terminal:'Terminal',explainTerminal:'Explain Terminal Error',help:'Hint',toggle:'Stop',continue:'Continue course',return:'Return to lesson',progress:'Progress',start:'Start lesson'}
 let frames=[],index=0,traceTitle=''
 function renderTrace(){
   el('trace').hidden=!frames.length
   if(!frames.length)return
   el('caption').textContent=(index+1)+' / '+frames.length+' · '+frames[index][0]
   el('diagram').textContent=frames[index][1]
   el('back').disabled=index===0
   el('forward').disabled=index===frames.length-1
 }
 el('back').onclick=()=>{if(index>0)index--;renderTrace()}
 el('forward').onclick=()=>{if(index+1<frames.length)index++;renderTrace()}
 let lastCard=''
 function discuss(m){
   const c=m.card
   el('discussion').hidden=!c
   const key=JSON.stringify([c,m.discussion?.key])
   if(!c || key===lastCard)return
   lastCard=key
   el('phase').textContent=c.feedback?'Why it works':c.probe?'Think it through':'Before you code'
   el('question').textContent=c.feedback||c.prompt
   el('probe').textContent=c.probe||''
   const box=el('responses')
   box.replaceChildren()
   function option(label,answer){
     const b=document.createElement('button')
     b.textContent=label
     b.onclick=()=>api.postMessage({discussion:m.discussion.key,answer})
     box.append(b)
   }
   if(c.feedback){
     if(c.more)option('Try a different example','next')
     else option('Practice again','again')
   }else{
     for(const choice of c.choices)option(choice,choice)
     option(c.choices.length?'Just tell me':'Compare your reasoning','tell')
   }
 }
 let previous='',lastLabels=''
 window.addEventListener('message',({data:m})=>{
  for(const id of ['title','task','step','mode','concept','example','command','why','hint','previous','solution']){
    const value=m[id]||''
    if(el(id).textContent!==value)el(id).textContent=value
  }
  el('second').hidden=!m.alternative
  el('reason').textContent=m.alternative?.why||''
  el('alternate').textContent=m.alternative?.code||''
  const d=m.diagnosis||{}
  el('explain').hidden=!m.diagnosis
  el('errorTitle').textContent=(d.stale?'Previous check · ':'')+(d.title||'')
  for(const key of ['where','evidence','meaning','fix','guide','raw']){
    el(key).textContent=d[key]||''
    el(key).hidden=!d[key]
  }
  el('sample').hidden=!d.example&&!d.code
  el('sample').textContent=[d.code?'Your line · '+d.code:'',d.example?'Example · '+d.example:''].filter(Boolean).join('\\n')
  frames=m.trace||[]
  if(traceTitle!==m.title||index>=frames.length)index=0
  traceTitle=m.title
  renderTrace()
  el('count').textContent=m.count+' / '+m.total+' passed'
  el('level').textContent=m.mastery?.label||''
  discuss(m)
  const progress=document.querySelector('progress')
  progress.max=m.total;progress.value=m.count
  el('label').textContent=m.line?'Line '+m.line+' · Check this':'Next step'
  el('solutionbox').hidden=!m.solution;el('learn').hidden=!m.concept;el('commands').hidden=!m.command;el('hintbox').hidden=!m.hint;el('previousbox').hidden=!m.previous
  el('task').hidden=m.task===m.step||!m.task
  const nav=document.querySelector('nav'), key=m.actions.join()+m.title+m.auto+m.mastery?.placement
  if(previous!==key){
   previous=key;nav.replaceChildren();el('dock').replaceChildren()
   for(const action of m.actions){
    const b=document.createElement('button')
    b.textContent=action==='auto'?(m.auto?'Auto: On':'Auto: Off'):m.paused?'Resume':names[action]
    if(action==='mastery'&&m.mastery?.placement)b.textContent='Start placement'
    if(action==='startProject'&&m.mode==='Independent project')b.textContent='New Attempt'
    b.onclick=()=>api.postMessage(action)
    b.dataset.action=action
    if(action===m.actions[0])el('dock').append(b)
    else nav.append(b)
   }

  }
  panel(m)
  const labels=Array.from(document.querySelectorAll('#dock button,nav button:not([hidden])'),b=>b.textContent)
  if(labels.join()!==lastLabels){api.postMessage({rendered:labels});lastLabels=labels.join()}
  for(const b of document.querySelectorAll('#dock button,nav button'))b.disabled=!!m.busy && b.textContent!=='Auto: On'
 })
 api.postMessage('ready')
 </script></body></html>`
}
function register(vscode, context, onRender = () => {}) {
  let view, state
  const discuss = require('./lessons/dialogue').discussion()
  const send = () => {
    if (view?.visible && state)
      view.webview.postMessage({ ...state, card: discuss(state.discussion) })
  }
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('goDrill.instructor', {
      resolveWebviewView(v) {
        view = v
        v.webview.options = { enableScripts: true, localResourceRoots: [] }
        v.webview.onDidReceiveMessage((action) => {
          if (view !== v) return
          if (Array.isArray(action?.rendered)) onRender(action.rendered)
          else if (action === 'ready') send()
          else if (
            state?.discussion &&
            action?.discussion === state.discussion.key
          ) {
            discuss(state.discussion, action.answer)
            send()
          } else if (
            (!state?.busy || action === 'auto') &&
            state?.actions.includes(action)
          )
            vscode.commands.executeCommand('goDrill.' + action)
        })
        v.onDidChangeVisibility(() => {
          if (v.visible) send()
          else onRender([])
        })
        v.onDidDispose(() => {
          if (view === v) {
            view = undefined
            onRender([])
          }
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
module.exports = { register, model, location, markup }
