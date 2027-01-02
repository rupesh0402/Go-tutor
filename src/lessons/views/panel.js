// Embedded in the instructor webview. All messages render as text.
function controls(el, scenes) {
  let timer,
    index = 0,
    title = '',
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
    const before = frames[index - 1]?.split('\n') || []
    el('picture').replaceChildren(
      ...frames[index].split('\n').map((text, i) => {
        const row = document.createElement('div')
        row.textContent = text
        if (index && before[i] !== text) row.className = 'changed'
        return row
      }),
    )
    el('timeline').replaceChildren(
      ...frames.map((_, i) => {
        const mark = document.createElement('span')
        if (i <= index) mark.className = 'filled'
        return mark
      }),
    )
    el('number').textContent =
      'Illustration · ' + (index + 1) + ' of ' + frames.length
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
  return (m) => {
    el('visual').hidden = !m.discussion
    if (title !== m.lessonKey) {
      title = m.lessonKey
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
    el('dashboard').hidden = !d
    if (d && m.lessonKey) {
      el('advice').textContent = d.advice
      el('scores').textContent = [
        d.independent + ' of ' + m.total + ' independent skills',
        d.ready + ' of ' + d.total + ' projects unlocked for assessment',
        m.mastery.predictions,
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
  }
}
module.exports = controls
