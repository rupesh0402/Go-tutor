const path = require('node:path')
const wordfreq = {
  id: 'wordfreq',
  title: 'Word Frequency',
  task: 'Count words and write a sorted CLI report.',
  sources: ['main.go', 'words.go'],
  test: 'words_test.go',
  solution: require('./solution'),
  stdin: 'Go code GO\n',
  stdout: 'code 1\ngo 2\n',
}
const groups = [
  ['src/projects/catalog.js', [wordfreq]],
  ['src/projects/pipeline.js', [require('./pipeline')]],
  ['src/projects/service.js', [require('./service')]],
  ['src/projects/milestones.js', require('./milestones')],
]
const catalog = groups.flatMap(([, items]) => items)
const lessons = require('../lesson')
const mastery = require('../lessons/learning/mastery')
const requirements = {
  wordfreq: ['count', 'letters', 'parse', 'reader', 'stream', 'flags', 'table'],
  pipeline: ['square', 'send', 'merge'],
  service: ['project', 'jsonReply', 'parallel', 'server'],
}
function readiness(spec, state, history) {
  const ids = spec.requires || requirements[spec.id]
  const skills = ids.map(lessons.lookup)
  return {
    after: Math.max(...skills.map((l) => lessons.indexOf(l) + 1)),
    missing: skills.filter((l) => mastery.level(state, history, l.id) < 4),
    untried: skills.filter((l) => !history[l.id]?.passes),
  }
}
const definitions = require('../definitions')
const projects = definitions.catalog(
  [
    ...groups,
    ['src/projects/portfolio.js', require('./portfolio').chapters],
    ['src/projects/tickets.js', require('./tickets')],
  ],
  (item, check) => {
    definitions.project(item, check)
    if (catalog.includes(item)) {
      const ids = item.requires || requirements[item.id]
      check(
        Array.isArray(ids) && ids.length && ids.every(lessons.lookup),
        'Unknown or missing prerequisite',
      )
    }
  },
)
const all = [...projects.values()]
function identify(dir) {
  const name = path.basename(dir)
  return all.find(
    (item) =>
      name.startsWith(item.id + '-') &&
      /^[a-zA-Z0-9]{6}$/.test(name.slice(item.id.length + 1)),
  )
}
module.exports = { catalog, identify, readiness }
