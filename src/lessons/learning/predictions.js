const cards = require('./prediction-cards')
const lessons = require('../../lesson')
const intervals = [0, 1, 3, 7, 14, 30]
// Count calendar days without adding a fixed number of hours across DST.
function day(d = new Date()) {
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000
}
function stats(state = {}, now = day()) {
  const rows = Object.values(state.items || {})
  return {
    today: rows.filter((r) => r.last === now).length,
    streak: state.last >= now - 1 && state.last <= now ? state.streak : 0,
    due: rows.filter((r) => r.due <= now).length,
    missed: rows.filter((r) => !r.level).length,
    seen: rows.length,
  }
}
function summary(state, now) {
  const s = stats(state, now)
  return (
    'Predictions · ' +
    s.today +
    ' today · ' +
    s.due +
    ' due · ' +
    s.streak +
    ' day streak · ' +
    s.seen +
    '/' +
    cards.length +
    ' seen'
  )
}
function record(state, card, correct, now = day()) {
  if (state.last !== now) {
    state.streak = state.last === now - 1 ? state.streak + 1 : 1
    state.last = now
  }
  const items = (state.items ||= {})
  const prior = items[card.key]
  // Extra practice on the same day never advances spacing.
  const level = !correct
    ? 0
    : prior?.due > now
      ? prior.level
      : Math.min((prior?.level || 0) + 1, intervals.length - 1)
  const due = correct && prior?.due > now ? prior.due : now + intervals[level]
  items[card.key] = { level, last: now, due }
}
function plan(state = {}, now = day(), topic = 'mixed') {
  const items = state.items || {}
  const rank = (c) => items[c.key]?.due ?? now + 0.5
  return cards
    .filter(
      (c) =>
        topic === 'mixed' ||
        c.topic === topic ||
        (topic === 'missed' && items[c.key]?.level === 0),
    )
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 5)
}
function portable(input, valid, number) {
  valid(input && typeof input === 'object' && !Array.isArray(input))
  const { items, last, streak } = input
  valid(items && typeof items === 'object' && !Array.isArray(items))
  const data = { last: number(last), streak: number(streak), items: {} }
  valid(streak > 0 && streak <= last + 1)
  for (const [key, r] of Object.entries(items)) {
    valid(cards.some((c) => c.key === key) && r && typeof r === 'object')
    valid(
      number(r.level) < intervals.length &&
        number(r.due) >= number(r.last) &&
        r.due - r.last <= intervals[r.level],
    )
    data.items[key] = { level: r.level, due: r.due, last: r.last }
  }
  return data
}
function shuffle(choices) {
  const result = choices.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
async function play(ui, read, save, current) {
  const state = read()
  const missed = stats(state).missed
  const choice = await ui.showQuickPick(
    [
      {
        label: 'Daily five',
        topic: 'mixed',
        detail:
          'Due cards first, then new examples. No effect on course scores.',
      },
      ...(missed
        ? [
            {
              label: 'Retry mistakes',
              topic: 'missed',
              description: String(missed),
            },
          ]
        : []),
      ...Array.from(new Set(cards.map((c) => c.topic)), (topic) => ({
        label: topic,
        topic,
        detail:
          topic === 'Find the bug'
            ? 'Pick the test input that exposes a defect.'
            : 'Predict the output of five examples.',
      })),
    ],
    { title: summary(state) },
  )
  if (!choice || !current()) return
  const set = plan(state, day(), choice.topic)
  let score = 0
  for (const [i, c] of set.entries()) {
    const picked = await ui.showInformationMessage(
      i +
        1 +
        ' / ' +
        set.length +
        ' · ' +
        (c.prompt || 'What does this print?'),
      { modal: true, detail: c.code },
      ...shuffle(c.choices),
    )
    if (!current() || !c.choices.includes(picked)) return
    const ok = picked === c.answer
    if (ok) score++
    const next = structuredClone(read() || {})
    record(next, c, ok)
    await save(next)
    if (!current()) return
    const end = i === set.length - 1
    const action = end ? 'Finish' : 'Next'
    const go = await ui.showInformationMessage(
      (ok ? 'Correct' : 'Try again later') + ' · ' + c.answer,
      {
        modal: true,
        detail: [
          c.why,
          c.reference,
          'Related lesson · ' + lessons.lookup(c.lesson).name,
          score + ' of ' + (i + 1) + ' correct',
          end ? summary(next) : '',
        ]
          .filter(Boolean)
          .join('\n\n'),
      },
      action,
    )
    if (go !== action || !current()) return
  }
}
module.exports = { cards, record, plan, stats, summary, play, portable, day }
