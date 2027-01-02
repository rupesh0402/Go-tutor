// Build questions from the same concept files as the numbered course.
// No answer, reference function or private case travels with a writing prompt.
const lessons = require('../../lesson')
const { packs, entries, quiz, demos } = require('../../content/catalog')
const display = (text) =>
  text === '' ? '(empty)' : text.trim() ? text : JSON.stringify(text)
function validate(data, lesson) {
  if (
    data.lesson !== lesson.id ||
    data.inputs?.length !== 5 ||
    !data.tasks?.length
  )
    throw Error('Incomplete practice for ' + lesson.id)
  const ids = new Set()
  for (const t of data.tasks) {
    if (
      !/^[a-z][a-z0-9-]*$/.test(t.id) ||
      ids.has(t.id) ||
      !t.goal?.trim() ||
      !t.solution?.startsWith('func solve(') ||
      !Array.isArray(t.imports) ||
      t.expected?.length !== 5 ||
      !t.expected.every((s) => typeof s === 'string')
    )
      throw Error('Invalid practice task ' + lesson.id + '/' + t.id)
    ids.add(t.id)
  }
}
function build(l, data) {
  validate(data, l)
  const q = data.extension?.quiz || quiz[l.id],
    demo = demos[l.id]
  const base = { lesson: l.id, title: l.name, rule: l.concept }
  function knowledge(id, question, answer) {
    return {
      ...base,
      key: l.id + '/' + id,
      kind: 'Recall',
      question,
      answer,
      why: demo?.[1] || l.concept,
      tip: q.rubric || 'Recall the rule above. Give a short answer.',
    }
  }
  const cards = [knowledge('recall', q.recall, q.answer)]
  const predictions = []
  for (const t of data.tasks) {
    const signature = t.solution.split('{')[0].trim()
    const prefix = [data.support, t.solution].filter(Boolean).join('\n\n')
    const key = l.id + '/' + t.id
    const example = (i) =>
      'solve(' + data.inputs[i] + ') → ' + display(t.expected[i])
    const write = {
      ...base,
      key: key + '/write',
      kind: 'Write Go',
      question: t.goal,
      signature,
      helper: data.support,
      tip: t.hint || demo?.[1] || l.concept,
      sample: [example(0), example(1)].join('\n'),
      task: t,
      data,
    }
    const trace = (i) => ({
      ...base,
      key: key + (i === 2 ? '/trace' : '/final'),
      kind: 'Predict',
      helper: prefix,
      question: 'fmt.Print(solve(' + data.inputs[i] + '))',
      answer: display(t.expected[i]),
      why: t.goal + ' Compare with ' + example(0) + '.',
      tip: 'Follow the function on a different input. An empty string is shown as (empty).',
    })
    cards.push(write, trace(2))
    predictions.push(trace(3))
  }
  cards.push(knowledge('edge', q.edge, q.result))
  return {
    id: l.id,
    title: l.name,
    track: l.track,
    cards,
    final:
      (data.finalTask &&
        predictions[data.tasks.findIndex((t) => t.id === data.finalTask)]) ||
      predictions.findLast(
        (_, i) => data.tasks[i].expected[2] !== data.tasks[i].expected[3],
      ) ||
      predictions[0],
  }
}
const groups = lessons.map((l) =>
  build(l, entries.find((e) => e.id === l.id).practice),
)
const extras = packs
  .sort((a, b) => a.extension.index - b.extension.index)
  .map((data) => {
    const { index, title, anchor, concept, quiz } = data.extension
    if (
      !lessons.lookup(anchor) ||
      !title ||
      !concept ||
      !quiz?.recall ||
      !quiz.answer ||
      !quiz.edge ||
      !quiz.result
    )
      throw Error('Incomplete extension ' + data.lesson)
    const lesson = {
      id: data.lesson,
      name: title,
      concept,
      track: 'Extensions',
    }
    return { ...build(lesson, data), index, anchor }
  })
const library = [...groups, ...extras]
const practice = library.flatMap((g) => g.cards)
const final = groups.map((g) => g.final)
function correct(card, value) {
  if (card.kind === 'Recall') {
    const accepted =
      card.answer === 'application/json'
        ? [card.answer]
        : card.answer.split('/')
    return accepted.some((a) => a.toLowerCase() === value.trim().toLowerCase())
  }
  return card.answer.trim() === value.trim()
}
module.exports = {
  extras,
  library,
  groups,
  practice,
  final,
  validate,
  build,
  correct,
}
