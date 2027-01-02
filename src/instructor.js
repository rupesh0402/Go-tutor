const { randomBytes } = require('node:crypto')
const lessons = require('./lesson')
const journey = require('./lessons/learning/journey')
const visuals = require('./lessons/help/visuals')
const bench = require('./lessons/views/workbench')

function location(message, doc) {
  const match =
    /(?:^|[\s/\\])(main|age_test)\.go:(\d+)(?::\d+)?(?=:|\s|$)/m.exec(
      message || '',
    )
  if (!match) return
  const line = Number(match[2])
  if (line >= 1 && line <= doc.lineCount) return line
}

function recap(id) {
  const topic = require('./content/topics').topicFor(id)
  if (topic)
    return {
      title: topic.title,
      recap: topic.recap,
      repair: topic.lessonIds.includes(id),
    }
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
  pass,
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
        'interview',
        'notebook',
        'predict',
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
  if (!active && session?.assessment)
    return {
      ...common,
      title:
        session.assessment === 'interview'
          ? 'Interview in progress'
          : 'Independent check in progress',
      step: 'Return to your exercise to run or submit your code.',
      actions: [
        'return',
        session.assessment === 'interview' ? 'endInterview' : 'mastery',
      ],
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
        'interview',
        'notebook',
        'predict',
      ],
    }
  if (session.assessment === 'interview') {
    const round = require('./lessons/learning/interviews').lookup(session.id)
    const left = Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000))
    return {
      ...common,
      title: round.name,
      lessonKey: session.id + '/' + session.started,
      mode: left
        ? 'Interview · ' +
          Math.floor(left / 60) +
          ':' +
          String(left % 60).padStart(2, '0')
        : 'Interview · Time up',
      task: round.task,
      signature: round.signature,
      step: text,
      pass,
      busy,
      diagnosis,
      actions: ['check', 'submit', 'endInterview'],
    }
  }
  const flow = require('./app/topic-loop').topicView(session, busy)
  if (flow) return { ...common, ...flow }
  const base = lessons.lookup(session.id)
  const l = session.review
    ? require('./lessons/learning/adaptive').review(
        base,
        session.reviewVersion || 1,
      )
    : base
  const guided = session.mode === 'Guided' && !session.reduced
  const reference = pass
    ? require('./lessons/help/coaching').reference(session)
    : undefined
  const hello = l.id === 'hello'
  return {
    ...common,
    title: l.name,
    lessonKey: session.id + '/' + session.started,
    pass,
    reference,
    signature: l.signature,
    stage:
      'Stage ' + journey.stage(l.id).index + ' · ' + journey.stage(l.id).title,
    scene: guided ? visuals.preferred(l.id) : undefined,
    discussion: guided
      ? { id: l.id, key: l.id + '/' + session.started }
      : undefined,
    diagnosis,
    alternative:
      session.failures >= 3 && !session.review
        ? require('./lessons/catalog/alternatives')[l.id]
        : undefined,
    basics: guided && !session.assessment && !session.review ? l.id : undefined,
    targets:
      guided && !session.assessment && !session.review
        ? require('./content/targets')[l.id]
        : undefined,
    book: guided && !session.assessment ? l.id : undefined,
    topic: guided && !session.assessment ? recap(l.id) : undefined,
    workbench: guided ? bench.guide(l) : undefined,
    trace: guided
      ? require('./lessons/help/guide').guide(l, history)
      : undefined,
    solution:
      session.failures >= 3
        ? require('./lessons/help/coaching').answer({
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
    step: text,
    line: guided ? line : undefined,
    concept: guided ? l.concept : undefined,
    example: guided
      ? session.observed && l.experiment
        ? 'Reproduce the edge case after the repair.'
        : l.example
      : undefined,
    hint:
      guided && session.hints > 0
        ? l.hints[(session.hints - 1) % l.hints.length]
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
      'submit',
      'mastery',
      'progress',
      ...(!session.assessment && session.mode === 'Guided'
        ? ['predict', 'interview', 'notebook']
        : []),
      ...(!session.assessment && (reference || session.failures >= 3)
        ? ['compare']
        : []),
      'terminal',
      ...(guided
        ? [
            ...(bench.available(l.id) ? ['rehearse'] : []),
            'explainLine',
            'experiment',
            'mentor',
            'reviewBasics',
            'explainTerminal',
            'glossary',
            'setupCheck',
            'path',
            'stageCheck',
          ]
        : []),
      ...(session.generated && require('./lessons/help/practice').practice(l.id)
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
 #book,#cheatsheet{width:100%;color:var(--vscode-textLink-foreground);background:transparent;text-align:left;padding:4px 0}
 #book:hover,#cheatsheet:hover{text-decoration:underline}
 #dock{display:flex;gap:6px;flex-wrap:wrap;padding:6px 0}
 #dock button{flex:1 1 55px}
 #dock button.primary{background:var(--vscode-button-background);color:var(--vscode-button-foreground)}
 #dock button.primary:hover{background:var(--vscode-button-hoverBackground)}
 button:disabled{opacity:.55;cursor:default}
 [hidden]{display:none!important}
 #brief{position:sticky;top:0;z-index:1;background:var(--vscode-sideBar-background,var(--vscode-editor-background));padding:8px 0}
 #task{white-space:pre-wrap;margin-bottom:5px}
 #signature{color:var(--vscode-textPreformat-foreground)}
 #prompt{max-height:35vh;overflow:auto}
 #save{color:var(--vscode-editorWarning-foreground)}
 #askText{width:100%;padding:8px;font:inherit;resize:vertical;background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--vscode-input-border,var(--vscode-focusBorder))}
 #reply{white-space:pre-wrap}
 #scene{width:100%;padding:6px;background:var(--vscode-dropdown-background);color:var(--vscode-dropdown-foreground)}
 .large,.large code{font-size:110%}.larger,.larger code{font-size:120%}
 #scores,#stages p{white-space:pre-line}
 #picture{min-height:5em}
 #picture div{padding:5px 8px;font-family:var(--vscode-editor-font-family);white-space:pre-wrap;border-left:2px solid transparent}
 #picture div:first-child{font-weight:bold;background:var(--vscode-textCodeBlock-background)}
 #picture .changed{border-color:var(--vscode-focusBorder);background:var(--vscode-textBlockQuote-background)}
 #timeline{display:flex;gap:3px;margin:8px 0}
 #timeline span{flex:1;height:4px;background:var(--vscode-descriptionForeground);opacity:.35}
 #timeline .filled{background:var(--vscode-progressBar-background);opacity:1}
 #stepbox{margin:5px 0 12px}
 #reference code,#lastCode{tab-size:2;line-height:1.5}
 #reference h2{color:var(--vscode-textLink-foreground)}
 #success{font-weight:bold;color:var(--vscode-testing-iconPassed,var(--vscode-foreground))}
 #intro{margin:5px 0 12px;padding:10px;background:var(--vscode-textBlockQuote-background)}
 summary{cursor:pointer;padding:9px 0;font-weight:600}
 details{border-top:1px solid var(--vscode-panel-border,var(--vscode-contrastBorder))}
 details[open]{padding-bottom:10px}
 nav:empty{display:none}nav{margin-bottom:10px}
 #font{flex:none;background:transparent;color:inherit;padding:2px 5px}
 #level,#stage{display:block}
 #topicFlow button,#topicRecap button{max-width:100%;white-space:normal;overflow-wrap:anywhere}
 #totals{display:grid;grid-template-columns:1fr auto;gap:5px 10px;margin:8px 0}
 #totals dd{margin:0;font-variant-numeric:tabular-nums;text-align:right}
 #progressSummary{color:var(--vscode-textLink-foreground);cursor:pointer}
 #openPractice{display:block;margin-top:6px}
 #topicFlow p{white-space:pre-line}
 #topicFlow summary:focus-visible{outline:2px solid var(--vscode-focusBorder)}
 @media(max-height:420px),(max-width:260px){#brief{position:static}#prompt{max-height:none}}
 @media(forced-colors:active){button,select{border:1px solid ButtonText}#picture .changed{outline:1px solid Highlight}}
 </style></head><body>
 <header><span id="mode"></span><span id="count"></span><button id="font" aria-label="Cycle text size">Aa</button></header>
 <details id="overview" hidden>
 <summary id="progressSummary"></summary>
 <dl id="totals"></dl>
 <small>A topic is complete when you solve every exercise in its pack. Test scores appear after the last answer.</small>
 <button id="openPractice">Continue practice →</button>
 </details>
 <div id="brief">
 <h1 id="title" aria-live="polite"></h1>
 <div id="prompt"><code id="signature"></code><p id="task"></p></div>
 <button id="book" hidden>Read first · Beginner guide →</button>
 <button id="cheatsheet" hidden>Cheatsheet · types, syntax, how-tos →</button>
 <div id="dock"></div><div id="success" role="status"></div>
 </div>
 <section id="targets" hidden>
 <h2>Example input</h2><code id="call"></code>
 <h2>Expected output</h2><code id="expected"></code><small id="resultOrder" hidden>First result · counts by level<br>Second result · number of rejected lines</small><p id="because"></p>
 <details id="moreCases"><summary>More examples</summary><code id="moreOutput"></code></details>
 </section>
 <button id="basics" hidden>Practise the basics</button>
 <section id="topicFlow" aria-labelledby="title" hidden></section>
 <details id="topicRecap"  hidden><summary id="topicTitle"></summary>
 <p id="topicText"></p><button id="openTopic">Open full lesson</button>
 <button id="repairTopic" hidden>Repair a broken example</button></details>
 <section id="reference" hidden>
 <h2>Recommended solution</h2>
 <code id="referenceCode"></code><p id="referenceWhy"></p>
 <nav id="referenceTools" aria-label="Compare solutions"></nav>
 </section>
 <aside id="intro" hidden><p><b>Run</b> checks your code here. After a ✓, <b>Submit</b> saves it and continues the course.</p><p>Open <b>Get unstuck</b> for a first step or <b>Learn</b> for a walkthrough.</p><button id="dismiss">Got it</button></aside>
 <section id="stepbox" role="status" hidden><h2 id="label"></h2><p id="step"></p></section>
 <p id="achievement" role="status" hidden></p>
 <details id="lastReference" hidden><summary id="lastTitle"></summary><code id="lastCode"></code><p id="lastWhy"></p></details>
 <details id="reflection" hidden><summary>Review your solution</summary><p id="reviewNote"></p></details>
 <details id="explain" hidden><summary id="errorTitle"></summary>
 <small id="where"></small><code id="evidence"></code>
 <p id="meaning"></p><h2 id="fixLabel">What to try</h2><p id="fix"></p>
 <button id="journal">Error journal</button>
 <code id="sample"></code><code id="guide"></code>
 <details><summary>Compiler and test output</summary><code id="raw"></code></details>
 </details>
 <details id="solutionbox" hidden><summary>Worked solution</summary><code id="solution"></code></details>
 <details id="second" hidden><summary>Compare a second approach</summary><p id="reason"></p><code id="alternate"></code></details>
 <details id="hintbox" hidden><summary>Last hint</summary><p id="hint"></p></details>
 <details id="previousbox" hidden><summary>Previous feedback</summary><p id="previous"></p></details>
 <nav id="extra" aria-label="Other actions"></nav>
 <details id="helpPlan" hidden><summary>Get unstuck</summary>
 <p id="plan"></p>
 <nav id="starterTools" aria-label="Practice with a starter"></nav>
 <details><summary>How do I read the syntax?</summary><p id="syntax"></p></details>
 <details><summary>Give me one more clue</summary><p id="clue"></p></details>
 <details><summary>Can I explain it?</summary><p id="edge"></p>
 <details><summary>Check my reasoning</summary><p id="reasoning"></p></details></details>
 </details>
 <details id="visual" hidden><summary>Visualize execution</summary>
 <select id="scene" aria-label="Illustration"></select><div id="timeline" aria-hidden="true"></div>
 <div id="picture" aria-live="polite"></div><small id="number"></small>
 <nav aria-label="Illustration controls"><button id="prev">Previous</button> <button id="play">Play</button> <button id="next">Next</button> <button id="rewind">Reset</button></nav></details>
 <details id="learn" hidden><summary>Learn</summary>
 <p id="concept"></p><code id="example"></code>
 <details id="askBox"><summary>Ask about this lesson</summary>
 <form id="askForm"><label for="askText">Your question</label>
 <textarea id="askText" rows="3" maxlength="700" required></textarea>
 <p><small>Preview the question, selected code and current diagnostic before copying or sending.</small></p>
 <button id="askSubmit">Preview question</button></form>
 <p id="reply" role="status"></p></details>
 <nav id="learning" aria-label="Learning tools"></nav>
 <details id="trace" hidden><summary>Lesson walkthrough</summary><code id="diagram"></code><p id="caption"></p><button id="back">Back</button> <button id="forward">Next</button></details>
 <details id="discussion" hidden><summary>Practice question</summary><div aria-live="polite">
 <h2 id="phase"></h2><p id="question"></p><p id="probe"></p><div id="responses"></div>
 </div></details></details>
 <details id="practice" hidden><summary>Practice</summary><nav id="tools" aria-label="Practice tools"></nav>
 <div id="commands"><small id="save"></small><code id="command"></code><p id="why"></p></div></details>
 <details id="review" hidden><summary>Review &amp; course</summary>
 <small id="stage"></small> <small id="level"></small>
 <progress aria-label="Course progress"></progress>
 <nav id="course" aria-label="Course tools"></nav>
 <section id="dashboard" hidden><h2>Your next session</h2><p id="advice"></p><p id="scores"></p><h2>Learning path</h2><div id="stages"></div></section></details>
 <script nonce="${n}">
 const api=acquireVsCodeApi(), el=id=>document.getElementById(id)
 const panel=(${require('./lessons/views/panel').toString()})(el,${JSON.stringify(visuals.scenes)})
 const renderTopic=(${require('./lessons/views/topic-panel').toString()})(el,api)
 el('repairTopic').onclick=()=>api.postMessage('rehearse')
 const names={startProblem:'Start problem',nextProblem:'Next',rehearse:'Try a starter',predict:'Predict output',interview:'Timed interview',endInterview:'End round',notebook:'Mistake notebook',profiles:'Learner profiles',portfolio:'Ledger and tickets',stageCheck:'Stage checks',path:'Choose path',glossary:'Glossary',setupCheck:'Setup check',experiment:'Experiment',runExperiment:'Run experiment',explainLine:'Explain this line',reviewBasics:'Review basics',mastery:'Mastery',compare:"Compare code",lab:"Lab guide",browse:"Browse course",gradeProject:'Grade Project',startProject:'Start Project',check:'Run',submit:'Submit',mentor:'Mentor options',terminal:'Terminal',explainTerminal:'Explain Terminal Error',help:'Hint',toggle:'Stop',continue:'Continue course',return:'Return to lesson',progress:'Progress',start:'Start lesson'}
 let frames=[],index=0,traceTitle=''
 function renderTrace(){
   el('trace').hidden=!frames.length
   if(!frames.length)return
   el('caption').textContent=(index+1)+' / '+frames.length+' · '+frames[index][0]
   el('diagram').textContent=frames[index][1]
   el('back').disabled=index===0
   el('forward').disabled=index===frames.length-1
 }
 el('journal').onclick=()=>api.postMessage('journal')
 el('openPractice').onclick=()=>api.postMessage('overviewPractice')
 el('basics').onclick=()=>api.postMessage('basics')
 el('openTopic').onclick=()=>api.postMessage('topic')
 el('book').onclick=()=>api.postMessage('handbook')
 el('cheatsheet').onclick=()=>api.postMessage('cheatsheet')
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
 el('dismiss').onclick=()=>{el('intro').hidden=true;api.postMessage('dismissIntro')}
 function group(action,m){
   if(action===m.actions[0])return 'dock'
   if(action==='rehearse')return 'starterTools'
   if(!m.lessonKey)return 'extra'
   if(['submit','help','endInterview'].includes(action))return 'dock'
   if(['experiment','explainLine','reviewBasics','glossary','mentor'].includes(action))return 'learning'
   if(['terminal','explainTerminal','lab','auto','setupCheck','toggle'].includes(action))return 'tools'
   if(action==='compare')return m.reference?'referenceTools':'extra'
   return 'course'
 }
 let previous='',lastLabels='',lessonKey
 el('askForm').onsubmit=e=>{
   e.preventDefault()
   const question=el('askText').value.trim()
   if(question)api.postMessage({lessonKey,question})
 }

 window.addEventListener('message',({data:m})=>{
  el('repairTopic').hidden=!m.topic?.repair
  el('topicRecap').hidden=!m.topic
  el('topicTitle').textContent=m.topic?m.topic.title+' · quick recap':''
  el('topicText').textContent=m.topic?.recap||''
  if(lessonKey!==m.lessonKey){
    lessonKey=m.lessonKey
    el('askText').value=''
    for(const section of document.querySelectorAll('details'))section.open=false
    el('topicRecap').open=!!m.topic
    el('prompt').scrollTop=0
    window.scrollTo(0,0)
    index=0
  }
  renderTopic(m)
  const [sample,...more]=m.targets||[]
  el('targets').hidden=!sample
  el('call').textContent=sample?.[0]||''
  el('expected').textContent=sample?.[1]||''
  el('resultOrder').hidden=m.basics!=='audit'
  el('because').textContent=sample?.[2]||''
  el('moreCases').hidden=!more.length
  el('moreOutput').textContent=more.map(([input,output,why])=>input+'\\n→ '+output+'\\n'+why).join('\\n\\n')
  el('basics').hidden=!m.basics
  el('basics').textContent=m.basics==='audit'?'Build up to audit · 10 small steps':'Practise this lesson'
  const signature=m.signature && m.task?.startsWith(m.signature+' · ')?m.signature:''
  el('signature').hidden=!signature
  if(el('signature').textContent!==signature)el('signature').textContent=signature
  const task=signature?m.task.slice(signature.length+3):m.task||''
  if(el('task').textContent!==task)el('task').textContent=task
  el('task').hidden=!task
  el('book').hidden=!m.book
  el('cheatsheet').hidden=!m.book
  el('intro').hidden=!m.intro
  el('helpPlan').hidden=!m.workbench
  for(const [id,key] of Object.entries({plan:'plan',syntax:'syntax',clue:'next',edge:'edge',reasoning:'explain'})){
    const value=m.workbench?.[key]||''
    if(el(id).textContent!==value)el(id).textContent=value
  }
  for(const id of ['title','step','mode','concept','example','command','why','hint','previous','solution']){
    const value=m[id]||''
    if(el(id).textContent!==value)el(id).textContent=value
  }
  el('reason').textContent=m.alternative?.why||''
  el('alternate').textContent=m.alternative?.code||''
  const d=m.diagnosis||{}
  el('explain').hidden=!m.diagnosis
  el('fixLabel').hidden=!d.fix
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
  el('count').textContent=m.count+' / '+m.total+' lessons passed'
  const stats=m.overview
  el('overview').hidden=!stats
  if(stats){
    const ratio=(value,total)=>value+' / '+total
    const testResult=t=>t.score===undefined?ratio(t.answered,t.total)+' answered':ratio(t.score,t.total)+' correct'
    el('progressSummary').textContent='Practice · '+ratio(stats.solved,stats.total)+' solved · All progress'
    const rows=[['Guided lessons',ratio(m.count,m.total)],['Practice problems',ratio(stats.solved,stats.total)],['Topics completed',ratio(stats.completed,stats.topics)],['Foundations test',testResult(stats.foundations)],['Course test',testResult(stats.course)],['Projects passed',ratio(stats.projects,stats.projectTotal)]]
    el('totals').replaceChildren(...rows.flatMap(([label,value])=>{
      const dt=document.createElement('dt'),dd=document.createElement('dd')
      dt.textContent=label;dd.textContent=value;return [dt,dd]
    }))
  }
  el('level').textContent=m.mastery?.label||''
  discuss(m)
  const progress=document.querySelector('progress')
  progress.max=m.total;progress.value=m.count
  const done=m.pass&&!m.busy
  el('stepbox').hidden=!m.step||m.step===m.task||!!(done&&m.step!==m.hint)
  el('label').hidden=!!done||!m.line
  el('label').textContent=m.line?'Line '+m.line:''
  const status=done?(m.pass.submitted?'✓ Submitted':'✓ All checks passed'):''
  if(el('success').textContent!==status)el('success').textContent=status
  const example=done&&m.reference
  if(example&&el('reference').hidden)window.scrollTo(0,0)
  el('reference').hidden=!example
  el('referenceCode').textContent=example?.code||''
  el('referenceWhy').textContent=example?.why||''
  const last=m.lastReference
  el('achievement').hidden=!last?.achievement||!!done||!!m.diagnosis
  el('achievement').textContent=last?.achievement?last.achievement+' · '+m.count+' of '+m.total+' lessons passed':''
  el('lastReference').hidden=!last||!!done
  el('lastTitle').textContent=last?'Previous solution · '+last.title:''
  el('lastCode').textContent=last?.code||''
  el('lastWhy').textContent=last?.why||''
  el('reflection').hidden=!done||!m.pass.review
  el('reviewNote').textContent=m.pass?.review||''
  el('solutionbox').hidden=!m.solution||!!done
  el('second').hidden=!m.alternative||!!done
  el('learn').hidden=!m.concept
  el('askSubmit').disabled=!!m.busy
  const reply=m.mentorReply?'Mentor · verify with Go tests\\n'+m.mentorReply:''
  if(el('reply').textContent!==reply){
    el('reply').textContent=reply
    if(reply){el('learn').open=true;el('askBox').open=true}
  }
  el('commands').hidden=!m.command
  el('practice').hidden=!m.command
  el('review').hidden=!!m.flow||!m.lessonKey||m.actions.includes('endInterview')
  el('hintbox').hidden=!m.hint||m.hint===m.step||!!done
  el('previousbox').hidden=!m.previous||!!m.diagnosis
  const key=m.actions.join()+!!m.reference+m.title+m.auto+m.mastery?.placement
  if(previous!==key){
   previous=key
   for(const id of ['dock','extra','learning','tools','course','starterTools','referenceTools'])el(id).replaceChildren()
   for(const action of m.actions){
    const b=document.createElement('button')
    b.textContent=action==='auto'?(m.auto?'Auto: On':'Auto: Off'):m.paused?'Resume':names[action]
    if(action==='mastery'&&m.mastery?.placement)b.textContent='Start placement'
    if(action==='startProject'&&m.mode==='Independent project')b.textContent='New Attempt'
    b.onclick=()=>api.postMessage(action)
    b.dataset.action=action
    el(group(action,m)).append(b)
   }
  }
  panel(m)
  for(const b of document.querySelectorAll('button[data-action]')){
    const a=b.dataset.action
    const submit=a==='submit'
    if(a==='help')b.textContent=m.hint?'Next hint':'Hint'
    if(submit)b.title=done?'Submit the passing version':'Run successfully to enable Submit'
    b.disabled=(!!m.busy && !(a==='auto'&&m.auto)) || (submit && (!done||m.pass.submitted))
    b.classList.toggle('primary',done?submit:a===m.actions[0])
  }
  const labels=Array.from(document.querySelectorAll('#dock button,#extra button'),b=>b.textContent)
  if(labels.join()!==lastLabels){api.postMessage({rendered:labels});lastLabels=labels.join()}
 })
 api.postMessage('ready')
 </script></body></html>`
}
function register(vscode, context, onRender = () => {}) {
  let view, state
  let welcomed = context.workspaceState?.get('runSubmitIntro', false)
  function dismissIntro() {
    welcomed = true
    context.workspaceState?.update('runSubmitIntro', true)
  }
  const discuss = require('./lessons/help/dialogue').discussion()
  const send = () => {
    if (view?.visible && state)
      view.webview.postMessage({
        ...state,
        intro: !!state.discussion && !welcomed,
        card: discuss(state.discussion),
      })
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
            state?.flow &&
            !state.busy &&
            action?.topicKey === state.lessonKey &&
            state.flow.choices.includes(action.answer)
          )
            vscode.commands.executeCommand(
              'goDrill.topicAnswer',
              action.topicKey,
              action.answer,
            )
          else if (
            (action === 'basics' && state?.basics) ||
            (action === 'overviewPractice' && state?.overview)
          )
            vscode.commands.executeCommand('goDrill.basics')
          else if (action === 'journal' && state?.diagnosis)
            vscode.commands.executeCommand('goDrill.journal')
          else if (action === 'topic' && (state?.topic || state?.flow?.intro))
            vscode.commands.executeCommand('goDrill.topic')
          else if (action === 'handbook' && state?.book)
            vscode.commands.executeCommand('goDrill.handbook')
          else if (action === 'cheatsheet' && state?.book)
            vscode.commands.executeCommand('goDrill.handbook', 'cheat-types')
          else if (action === 'dismissIntro') dismissIntro()
          else if (
            state?.discussion &&
            !state.busy &&
            action?.lessonKey === state.lessonKey &&
            typeof action.question === 'string' &&
            action.question.trim() &&
            action.question.length <= 700
          )
            vscode.commands.executeCommand('goDrill.mentor', action.question)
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
    if (!welcomed && state.pass) dismissIntro()
    send()
  }
}
module.exports = { register, model, location, markup }
