// Embedded in the instructor webview. All messages render as text.
function controls(el, scenes) {
  let timer,
    index = 0,
    page = 'learn',
    title = '',
    model,
    font = 0
  const topics = Object.keys(scenes)
  const select = el('scene')
  for (const topic of topics) select.add(new Option(topic, topic))
  function pause() {
    clearInterval(timer)
    timer = undefined
    el('play').textContent = 'Play'
  }
  function paint() {
    const frames = scenes[select.value]
    el('picture').textContent = frames[index]
    el('number').textContent = index + 1 + ' of ' + frames.length
    el('prev').disabled = index === 0
    el('next').disabled = index === frames.length - 1
    if (el('next').disabled) pause()
  }
  function move(to) {
    pause()
    index = to
    paint()
  }
  select.onchange = () => move(0)
  el('prev').onclick = () => move(index - 1)
  el('next').onclick = () => move(index + 1)
  el('rewind').onclick = () => move(0)
  el('play').onclick = () => {
    if (timer) return pause()
    if (el('next').disabled) move(0)
    el('play').textContent = 'Pause'
    timer = setInterval(() => {
      index++
      paint()
    }, 2200)
  }
  el('visual').ontoggle = () => {
    if (!el('visual').open) pause()
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  el('font').onclick = () => {
    font = (font + 1) % 3
    document.body.classList.toggle('large', font === 1)
    document.body.classList.toggle('larger', font === 2)
    el('font').textContent = ['Aa', 'Aa +', 'Aa ++'][font]
  }
  const areas = {
    learn: ['trace', 'discussion', 'learn', 'visual'],
    practice: ['commands'],
    review: ['dashboard'],
  }
  const actionPage = {
    experiment: 'learn',
    explainLine: 'learn',
    reviewBasics: 'learn',
    glossary: 'learn',
    mastery: 'review',
    progress: 'review',
    stageCheck: 'review',
    startProject: 'review',
    path: 'review',
    portfolio: 'review',
    profiles: 'review',
    terminal: 'practice',
    explainTerminal: 'practice',
    lab: 'practice',
    auto: 'practice',
    setupCheck: 'practice',
    toggle: 'practice',
  }
  function render() {
    const tabs = !!model.discussion
    el('tabs').hidden = !tabs
    for (const area of Object.keys(areas)) {
      el('tab-' + area).setAttribute(
        'aria-pressed',
        page === area ? 'true' : 'false',
      )
      for (const id of areas[area]) {
        const present = {
          trace: model.trace?.length,
          discussion: model.card,
          learn: model.concept,
          visual: tabs,
          commands: model.command,
          dashboard: tabs,
        }[id]
        el(id).hidden = !present || (tabs && page !== area)
      }
    }
    for (const button of document.querySelectorAll('nav button')) {
      const group =
        button.dataset.action === 'path' && !model.mastery?.profile
          ? ''
          : actionPage[button.dataset.action]
      button.hidden = !!(tabs && group && group !== page)
    }
    if (!tabs || page !== 'learn') pause()
  }
  for (const name of Object.keys(areas))
    el('tab-' + name).onclick = () => {
      page = name
      render()
    }
  return (m) => {
    model = m
    if (title !== m.title) {
      page = 'learn'
      title = m.title
      select.selectedIndex = m.scene || 0
      move(0)
    }
    el('stage').textContent = [m.mastery?.learner, m.stage]
      .filter(Boolean)
      .join(' · ')
    el('save').textContent = m.mastery?.unsaved
      ? 'Unsaved edits · Terminal uses the saved file.'
      : ''
    const d = m.mastery?.dashboard
    if (d) {
      el('advice').textContent = d.advice
      el('scores').textContent = [
        d.independent + ' of ' + m.total + ' independent skills',
        d.ready + ' of ' + d.total + ' projects unlocked for assessment',
        'Retained · ' + (d.strong.join(', ') || 'no delayed passes yet'),
        'Review due · ' + (d.due.join(', ') || 'none'),
        'Needs practice · ' + (d.focus.join(', ') || 'none'),
      ].join('\n')
      el('stages').replaceChildren()
      for (const s of d.stages) {
        const row = document.createElement('p'),
          bar = document.createElement('progress')
        row.textContent =
          s.index +
          ' · ' +
          s.title +
          '\n' +
          s.passed +
          '/' +
          s.ids.length +
          ' passed · ' +
          s.independent +
          ' independent'
        bar.value = s.independent
        bar.max = s.ids.length
        bar.setAttribute('aria-label', s.title + ' independent')
        row.append(bar)
        el('stages').append(row)
      }
    }
    render()
  }
}
module.exports = controls
