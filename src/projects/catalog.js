const path = require('node:path')
const catalog = [
  {
    id: 'wordfreq',
    title: 'Word Frequency',
    task: 'Count words and write a sorted CLI report.',
    sources: ['main.go', 'words.go'],
    test: 'words_test.go',
    solution: require('./solution'),
    stdin: 'Go code GO\n',
    stdout: 'code 1\ngo 2\n',
  },
  require('./pipeline'),
  require('./service'),
  ...require('./milestones'),
]
const lessons = require('../lesson')
const mastery = require('../lessons/mastery')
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
const all = [
  ...catalog,
  ...require('./portfolio').chapters,
  ...require('./tickets'),
]
function identify(dir) {
  const name = path.basename(dir)
  return all.find(
    (item) =>
      name.startsWith(item.id + '-') &&
      /^[a-zA-Z0-9]{6}$/.test(name.slice(item.id.length + 1)),
  )
}
module.exports = { catalog, identify, readiness }
