const { generate } = require('../gemini')
const topic = process.argv.slice(2).join(' ').trim()
if (!topic || topic.length > 250) {
  console.error('Supply a topic of 1–250 characters.')
  process.exitCode = 1
} else {
  generate(
    'Draft one Go 1.22 standard-library debugging exercise for an experienced programmer. Include a failing example, expected behavior, two hints and a table-driven test. Return Markdown. Topic: ' +
      topic,
  )
    .then((text) =>
      console.log(require('node:util').stripVTControlCharacters(text)),
    )
    .catch((error) => {
      console.error(error.message)
      process.exitCode = 1
    })
}
