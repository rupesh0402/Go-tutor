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
]
function identify(dir) {
  const name = path.basename(dir)
  return catalog.find(
    (item) =>
      name.startsWith(item.id + '-') &&
      /^[a-zA-Z0-9]{6}$/.test(name.slice(item.id.length + 1)),
  )
}
module.exports = { catalog, identify }
