const lessons = require('./lesson')
const fs = require('node:fs/promises')
const path = require('node:path')
function next(id, history) {
  const i = lessons.findIndex((l) => l.id === id)
  if (i < 0) throw Error('Unknown lesson')
  return lessons.slice(i + 1).find((l) => !history[l.id]?.passes)
}
function plan(l) {
  if (l.id === 'pair') return l.task
  return [
    l.concept,
    'Example — ' + l.example,
    'Your turn — ' + l.task,
    'Click the book to check your work and continue.',
  ].join('\n\n')
}
function starter(l) {
  const lines = plan(l)
    .split('\n')
    .flatMap((s) => s.match(/.{1,75}(?:\s|$)|\S+/g) || [''])
  return [
    '// ' + l.name,
    ...lines.map((s) => (s.trim() ? '// ' + s.trim() : '//')),
    '',
    l.id === 'hello' ? '' : 'package main',
    '',
    '',
  ].join('\n')
}
async function create(root, l) {
  const dir = await fs.mkdtemp(path.join(root, 'go-' + l.id + '-'))
  const file = path.join(dir, l.id === 'table' ? 'age_test.go' : 'main.go')
  await fs.writeFile(file, starter(l), { flag: 'wx' })
  return file
}
function delay(run) {
  // Give a learner time to think. After repeated misses, offer support earlier.
  return (
    Math.max(20, Math.min(120, run.pace || 60) - 15 * (run.failures || 0)) *
    1000
  )
}
function feedback(message, l, failures) {
  const rules = [
    [/spawn .*ENOENT/, 'Go could not start. Check the compiler installation.'],
    [
      /declared and not used|imported and not used/,
      'Use the unused name or remove its declaration.',
    ],
    [/undefined:/, 'Check spelling, capitalization and imports.'],
    [/missing return/, 'Every path through this function needs a result.'],
    [
      /cannot use|mismatched types/,
      'Compare the expected type with the value you supplied.',
    ],
    [
      /index out of range/,
      'Check the length before indexing. The last index is len(s)-1.',
    ],
    [/nil pointer/, 'Which pointer might be nil before you dereference it?'],
    [
      /timed out|deadlock|Time limit/,
      'Look for a blocked send, receive, wait or loop that never exits.',
    ],
  ]
  return (
    rules.find(([re]) => re.test(message))?.[1] ||
    l.hints[Math.min(failures - 1, 1)]
  )
}
module.exports = { next, plan, starter, create, delay, feedback }
