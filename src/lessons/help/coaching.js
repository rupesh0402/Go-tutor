const answers = require('../catalog/answers')
const lessons = require('../../lesson')
function answer(session) {
  return (
    (session.review &&
      session.reviewVersion !== 1 &&
      require('../catalog/transfer').contract(session.id)?.solution) ||
    (session.review && answers['review' + session.id]) ||
    lessons.lookup(session.id)?.repair ||
    answers[session.id]
  )
}
// Explain the choices made in the checked answer. Never infer that the learner's approach is wrong.
const choices = {
  hello:
    'Println adds the final newline. The greeting stays in one string so the spaces and punctuation are easy to check.',
  add: 'Both inputs are integers. Grouping their names under one type keeps the signature short. Return the expression directly.',
  bill: 'The fee stays fixed, so it is a constant. Naming the subtotal makes it clear which part of the bill depends on quantity.',
  mean: 'Convert the sum before division. With 3 and 4, Go divides 7.0 by 2 and keeps 3.5. Converting after integer division would give 3.',
  even: 'The comparison already produces a bool. Returning it directly handles negative even numbers and zero too.',
  clamp:
    'Each early return handles one boundary. Reaching the final line means the original number is already in range.',
  label:
    'Each case returns its answer immediately. Only unmatched codes reach the last return.',
  sum: 'Starting at zero covers an empty range. Using <= includes the last number exactly once.',
  positive:
    'The blank identifier _ skips the index. Only positive elements change the counter, and each changes it by one.',
  filter:
    'The result starts empty. Saving the slice returned by append keeps its new length and any new storage. The input stays unchanged.',
  clone:
    'slices.Clone makes the intent explicit and preserves nil. For []int, the caller can change an element of the copy without changing the original.',
  letters:
    'RuneCountInString counts Unicode code points directly. In "A界" it counts two runes, while len counts four bytes.',
  count:
    'Create the map once. A missing key reads as zero, so freq[word]++ stores 1 on the first visit and adds one on every repeat. No separate check is needed.',
  find: 'The two-result lookup gives you both facts in one operation. A stored zero returns 0, true. A missing key returns 0, false.',
  bump: 'The nil check guards the dereference. In Go, *p++ increments the integer at p, just like (*p)++.',
  area: 'Naming W and H makes the rectangle easy to read. The method owns the formula, so callers can reuse it.',
  cli: 'Go checks the length first. If it is wrong, || skips args[0], avoiding an out-of-bounds access.',
  receive:
    'Ranging over the channel reads queued values and stops after closure. The receiver leaves closing to the sender.',
}
function reference(session) {
  if (session.assessment) return
  const lesson = lessons.lookup(session.id)
  if (!lesson) return
  const code = answer({ ...session, reviewVersion: session.reviewVersion || 1 })
  const review =
    session.review &&
    require('../learning/adaptive').review(lesson, session.reviewVersion || 1)
  const why =
    review && review.signature !== lesson.signature
      ? review.goal
      : choices[lesson.id] || lesson.experiment?.repair || lesson.concept
  return {
    title: review?.name || lesson.name,
    code:
      lesson.id === 'hello'
        ? code.trim()
        : code.replace(/^package main\s+/, '').trim(),
    why,
  }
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
module.exports = { answer, reference, detail, eligible, scheduler }
