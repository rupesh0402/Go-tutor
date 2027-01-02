// Load trusted, packaged content only. Preserve persisted IDs independently of folder names.
const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname, 'topics')
const entries = []
const packs = []
const targets = {}
const answers = {}
const demos = {}
const quiz = {}
for (const folder of fs.readdirSync(root, { withFileTypes: true })) {
  if (!folder.isDirectory()) continue
  const dir = path.join(root, folder.name)
  const practice = require(path.join(dir, 'practice.json'))
  if (practice.extension) {
    if (
      practice.lesson !== 'extra-' + folder.name ||
      fs.existsSync(path.join(dir, 'lesson.json'))
    )
      throw Error('Invalid extra pack ' + dir)
    packs.push(practice)
    continue
  }
  const data = require(path.join(dir, 'lesson.json'))
  const { id, example: e } = data
  let exercise = data.exercise
  if (exercise?.experiment) {
    const { pattern } = exercise.experiment
    if (typeof pattern !== 'string' || !pattern.trim())
      throw Error('Missing panic pattern in ' + dir)
    exercise = {
      ...exercise,
      experiment: { ...exercise.experiment, pattern: new RegExp(pattern) },
    }
  }
  if (id === 'letters') {
    const {
      solution,
      starter,
      ...spec
    } = require('./topics/strings/exercises/letters.json')
    exercise = { ...spec, imports: [], support: '' }
    answers[id] = solution
  }
  if (id === 'audit') {
    const audit = require('./topics/log-classification/audit')
    exercise = { ...exercise, test: audit.test }
    targets[id] = audit.examples
  } else targets[id] = data.targets
  if (id !== exercise.id) throw Error('Mismatched exercise in ' + dir)
  if (data.answer) answers[id] = data.answer
  if (data.reviewAnswer) answers['review' + id] = data.reviewAnswer
  const { signature, goal } = exercise
  const lesson = {
    ...exercise,
    fn: signature?.match(/^func (\w+)/)?.[1] || 'main',
    task: [signature, goal].filter(Boolean).join(' · '),
  }
  const demo = [
    e.purpose,
    e.syntax,
    e.detail,
    e.body,
    e.output,
    e.change,
    e.link,
  ]
  if (e.declarations !== undefined) demo.push(e.declarations)
  if (e.edit) demo[8] = e.edit
  demos[id] = demo
  quiz[id] = data.quiz
  entries.push({
    id,
    folder: folder.name,
    lesson,
    practice,
  })
}
module.exports = { packs, entries, answers, targets, demos, quiz }
