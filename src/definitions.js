// Validate trusted course data before it can create files or affect progress.
const text = (value) => typeof value === 'string' && value.trim().length > 0
function catalog(groups, validate) {
  const entries = new Map()
  for (const [file, items] of groups) {
    for (const item of items) {
      const id = item?.id
      const requireField = (valid, message) => {
        if (!valid)
          throw Error(file + ' [' + (id || 'missing ID') + '] ' + message)
      }
      requireField(
        text(id) &&
          /^[a-zA-Z][a-zA-Z0-9]*$/.test(id) &&
          !Object.hasOwn(Object.prototype, id),
        'Invalid ID',
      )
      requireField(!entries.has(id), 'Duplicate ID')
      for (const key of ['title', 'task'])
        requireField(text(item[key]), 'Missing ' + key)
      validate(item, requireField)
      entries.set(id, item)
    }
  }
  return entries
}
function lesson(item, check) {
  check(/^[A-Za-z]+$/.test(item.id), 'Use letters for lesson IDs')
  for (const key of ['goal', 'concept', 'example'])
    check(text(item[key]), 'Missing ' + key)
  check(
    Array.isArray(item.hints) &&
      item.hints.length === 2 &&
      item.hints.every(text),
    'Expected two hints',
  )
  if (item.id !== 'hello')
    check(
      text(item.signature) &&
        /^func (\w+)[([]/.exec(item.signature)?.[1] === item.fn,
      'Check function signature',
    )
  if (!['hello', 'table'].includes(item.id))
    check(text(item.test), 'Missing Go checks')
  const answer = item.repair || require('./lessons/catalog/answers')[item.id]
  check(
    text(answer) && answer.startsWith('package main') && answer !== item.broken,
    'Missing or invalid worked answer',
  )
}
function project(item, check) {
  check(
    Array.isArray(item.sources) && item.sources.length,
    'Missing project sources',
  )
  check(!item.assets || Array.isArray(item.assets), 'Invalid assets')
  const paths = [
    ...item.sources,
    ...(item.assets || []),
    'PROJECT.md',
    item.test,
    'grader_test.go',
  ]
  const unique = new Set(['go.mod'])
  for (const name of paths) {
    check(
      text(name) &&
        name
          .split('/')
          .every((s) => /^[a-zA-Z0-9_.-]+$/.test(s) && s !== '.' && s !== '..'),
      'Unsafe project path ' + name,
    )
    check(!unique.has(name.toLowerCase()), 'Duplicate path ' + name)
    unique.add(name.toLowerCase())
    if (item.files)
      check(text(item.files[name]), 'Missing project file ' + name)
    else
      check(
        item.id === 'wordfreq' &&
          require('node:fs').existsSync(
            require('node:path').join(__dirname, 'projects', item.id, name),
          ),
        'Missing project file ' + name,
      )
  }
  for (const name of item.sources)
    check(text(item.solution?.[name]), 'Missing solution for ' + name)
  check(item.test.endsWith('_test.go'), 'Expected a Go test file')
}
module.exports = { catalog, lesson, project }
