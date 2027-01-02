const fs = require('node:fs')
const path = require('node:path')

function load(dir) {
  const read = (file) => {
    const value = fs
      .readFileSync(path.join(dir, file), 'utf8')
      .replaceAll('\r\n', '\n')
      .trim()
    if (!value) throw Error('Empty topic part: ' + file)
    return value
  }
  const meta = JSON.parse(read('topic.json'))
  const predict = read('predict.md')
  const blocks = (text) => [
    ...text.matchAll(/```go\n([\s\S]*?)\n```\s*```text\n([\s\S]*?)\n```/g),
  ]
  const [[, snippet, answer]] = blocks(predict)
  const intro = read('intro.md')
  const debrief = read('debrief.md')
    .split(/^## /m)
    .slice(1)
    .map((s) => {
      const [heading, ...lines] = s.split('\n')
      return [heading, lines.join('\n').trim()]
    })
  const reference = read('reference.md')
  const [title, ...parts] = reference
    .split(/^## (?=Cheatsheet · )/m)
    .at(-1)
    .split(/^## /m)[0]
    .split(/^### /m)
  const demo = parts.pop() || ''
  const [[, program, output] = []] = blocks(demo)
  const cheatsheet = {
    id: 'cheat-' + path.basename(dir),
    title: title.trim(),
    rows: parts.map((part) => {
      const [label, code] = part.split(/^```go\n|^```$/m)
      return [label.trim(), code?.trim()]
    }),
    program,
    output,
    trap: demo.split('```').at(-1).trim(),
  }
  const interviews = read('interview.md')
    .split(/^## /m)
    .slice(1)
    .map((part, index) => {
      const [title, task, hint] = part.split('\n\n')
      const [[, program, output]] = blocks(part)
      return {
        id: meta.interviews[index],
        title,
        task,
        hint: hint.replace(/^Hint: /, ''),
        program: program + '\n',
        output,
      }
    })
  const exercises = {}
  const repairs = {}
  for (const id of meta.lessonIds) {
    if (!/^[a-zA-Z]+$/.test(id)) throw Error('Invalid lesson ID')
    exercises[id] = JSON.parse(read('exercises/' + id + '.json'))
    repairs[id] = JSON.parse(read('repair/' + id + '.json'))
  }
  return {
    ...meta,
    name: path.basename(dir),
    intro,
    debrief,
    exercises,
    repairs,
    interviews,
    predict: {
      prompt: predict.split('\n')[0],
      snippet,
      answer,
      choices: meta.predictionChoices,
      why: predict.split('\n').at(-1),
    },
    cheatsheet,
    examples: blocks(reference).map(([, program, output]) => ({
      program,
      output,
    })),
  }
}
function validate(topic, lessons) {
  const text = (s) => typeof s === 'string' && s.trim()
  if (
    !text(topic.title) ||
    !Number.isInteger(topic.order) ||
    !topic.lessonIds.length ||
    topic.debrief.length !== 4 ||
    !topic.debrief.flat().every(text) ||
    !topic.examples.length ||
    !topic.cheatsheet.rows.length ||
    !topic.cheatsheet.rows.flat().every(text) ||
    ![
      topic.cheatsheet.program,
      topic.cheatsheet.output,
      topic.cheatsheet.trap,
    ].every(text) ||
    !topic.interviews.length ||
    !topic.interviews.every((i) =>
      [i.id, i.title, i.task, i.hint, i.program, i.output].every(text),
    )
  )
    throw Error('Incomplete topic ' + topic.name)
  for (const id of [...topic.lessonIds, ...topic.related])
    if (!lessons.lookup(id)) throw Error('Unknown lesson ' + id)
  for (const id of topic.lessonIds) {
    const e = topic.exercises[id],
      r = topic.repairs[id]
    if (
      e.id !== id ||
      ![
        e.goal,
        e.starter,
        e.solution,
        e.test,
        r.start,
        r.solved,
        r.output,
      ].every(text)
    )
      throw Error('Invalid exercise ' + id)
  }
  for (const q of [topic.predict, topic.check])
    if (
      !text(q.prompt) ||
      !text(q.why) ||
      q.choices.length < 2 ||
      !q.choices.includes(q.answer)
    )
      throw Error('Invalid question')
}
const root = path.join(__dirname, 'topics')
const topics = fs
  .readdirSync(root, { withFileTypes: true })
  .filter(
    (entry) =>
      entry.isDirectory() &&
      fs.existsSync(path.join(root, entry.name, 'topic.json')),
  )
  .map((entry) => load(path.join(root, entry.name)))
  .sort((a, b) => a.order - b.order)
const topicFor = (id) =>
  topics.find((t) => t.lessonIds.includes(id)) ||
  topics.find((t) => t.related.includes(id))
const lessonTopic = (id) => topics.find((t) => t.lessonIds.includes(id))
module.exports = { load, validate, topics, topicFor, lessonTopic }
