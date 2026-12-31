const answers = require('./answers')
const lessons = require('../lesson')
function answer(session) {
  return (
    (session.review &&
      session.reviewVersion !== 1 &&
      require('./transfer').contract(session.id)?.solution) ||
    (session.review && answers['review' + session.id]) ||
    lessons.lookup(session.id)?.repair ||
    answers[session.id]
  )
}
function detail(message, lesson) {
  const rows = message
    .trim()
    .split('\n')
    .map((s) => s.trim())
  const row =
    rows.find((s) => s.includes('panic:')) ||
    rows.find((s) => s.includes('.go:')) ||
    rows.find((s) => s && !s.startsWith('#')) ||
    'Check failed'
  if (/undefined: main|undefined: .*main$/.test(row))
    return 'Add a func main() entry point for the executable.'
  if (/undefined: /.test(row)) {
    const name = row.split('undefined: ')[1].split(' ')[0]
    if (name === lesson.fn)
      return 'Missing the expected function. Declare ' + lesson.signature + '.'
    const pkg = {
      http: 'net/http',
      json: 'encoding/json',
      fmt: 'fmt',
      sync: 'sync',
      context: 'context',
      strings: 'strings',
      time: 'time',
      strconv: 'strconv',
      io: 'io',
      atomic: 'sync/atomic',
      flag: 'flag',
      os: 'os',
      errors: 'errors',
      sql: 'database/sql',
      testing: 'testing',
      fs: 'io/fs',
      slog: 'log/slog',
    }[name]
    if (typeof pkg === 'string')
      return row + ' — If using the standard package, import "' + pkg + '".'
  }
  if (/missing return/.test(row))
    return row + ' — Check every branch of ' + lesson.signature + '.'
  if (/still shares storage/.test(row))
    return 'Writing through your result changed the input. Reslicing only copies the slice header.'
  return row.replace(/^coach_test.go:\d+:\s*/, 'Test failed · ').slice(0, 300)
}
function eligible(run, filename, root, trusted) {
  if (
    !trusted ||
    !run?.generated ||
    run.mode !== 'Guided' ||
    run.paused ||
    run.complete ||
    run.checked
  )
    return false
  const path = require('node:path')
  const dir = path.dirname(filename)
  return (
    path.dirname(dir) === root &&
    path.basename(dir).startsWith('go-' + run.id + '-') &&
    path.basename(filename) === (run.id === 'table' ? 'age_test.go' : 'main.go')
  )
}
function scheduler(delay = 1800) {
  let handle, controller
  function cancel() {
    clearTimeout(handle)
    controller?.abort()
    controller = undefined
  }
  function schedule(task) {
    cancel()
    const job = (controller = new AbortController())
    handle = setTimeout(() => task(job.signal), delay)
  }
  return { schedule, cancel }
}
module.exports = { answer, detail, eligible, scheduler }
