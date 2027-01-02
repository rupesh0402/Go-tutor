const lessons = require('../../lesson')
const bank = require('../catalog/exam')
const placement = [
  [
    'hello',
    'Which package name marks a runnable Go program?',
    'main/package main',
  ],
  ['bill', 'What is the zero value of an int variable?', '0/zero'],
  [
    'clone',
    'Does a subslice normally share its backing array with its source?',
    'yes/true',
  ],
  [
    'receive',
    'Which keyword iterates until a channel closes and drains?',
    'range',
  ],
  [
    'typed',
    'Can an error interface containing a typed nil pointer compare unequal to nil?',
    'yes/true',
  ],
]
// Interleave tracks. Each item targets a different situation from the lesson quiz.
const final = [
  ['mean', 'What is float64(11) / 4?', '2.75'],
  [
    'send',
    'Which context method returns the reason for cancellation?',
    'Err/Err()/ctx.Err()',
  ],
  ['letters', 'How many bytes does len("A界") return?', '4/four'],
  [
    'transaction',
    'Which method undoes an unfinished SQL transaction?',
    'Rollback/tx.Rollback()',
  ],
  ['bump', 'x := 2; p := &x; *p += 3. What is x?', '5/five'],
  [
    'quorum',
    'Among 7 replicas, two sets of 5 overlap by at least how many?',
    '3/three',
  ],
  [
    'parse',
    'Which errors function checks whether a wrapped chain matches a sentinel?',
    'Is/errors.Is',
  ],
  [
    'assertion',
    'For var x any = 7, what is ok in _, ok := x.(int64)?',
    'false',
  ],
  ['batch', 's has length 3 and capacity 8. What is cap(s[:2:2])?', '2/two'],
  ['paths', 'Directed edges A→B, B→C, A→C. Fewest edges from A to C?', '1/one'],
  [
    'closedlab',
    'Will a select default prevent a panic when the only other case sends to a closed channel?',
    'no/false',
  ],
  [
    'client',
    'Which HTTP response field contains the numeric status?',
    'StatusCode/resp.StatusCode',
  ],
  [
    'lostwrites',
    'Two goroutines both read 5 and each writes its saved value plus one under separate write locks. Final value?',
    '6/six',
  ],
  [
    'hello',
    'Does pressing Enter after fmt.Print("Go") in the source add a newline to the output?',
    'no/false',
  ],
  [
    'pool',
    '12 jobs each take one second. With three workers and no overhead, minimum seconds?',
    '4/four',
  ],
  [
    'count',
    'What is len of a map after assigning the same key three times from empty?',
    '1/one',
  ],
  [
    'reader',
    'Which io function fills the supplied buffer or returns an error if it cannot? Name only.',
    'ReadFull/io.ReadFull',
  ],
  ['area', 'What punctuation selects a field on a struct value?', './dot'],
  [
    'dedupe',
    'After a consumer restarts, will an in-memory set alone remember processed IDs?',
    'no/false',
  ],
  [
    'typed',
    'For var e error with no assignment, is e == nil true?',
    'yes/true',
  ],
  [
    'transform',
    'An elementwise transformation maps three strings to their lengths. How many output elements?',
    '3/three',
  ],
  [
    'invoice',
    'A total of 80 gets a 15 percent discount. How much remains?',
    '68',
  ],
  ['coins', 'Using unlimited coins 1, 3 and 4, fewest coins for 6?', '2/two'],
  [
    'retain',
    'A small view still references a large array. Does setting only the original slice to nil make the array collectible?',
    'no/false',
  ],
  [
    'cache',
    'A cache entry is valid only before its deadline. Is it valid at the exact deadline?',
    'no/false',
  ],
  [
    'blocked',
    'Which select clause runs immediately if no communication is ready? Name the keyword.',
    'default',
  ],
  [
    'bill',
    'What type does Go infer for the variable in price := 7.5?',
    'float64',
  ],
  [
    'parallel',
    'Which sync type allows a parent to wait for a group of goroutines?',
    'WaitGroup/sync.WaitGroup',
  ],
  [
    'positive',
    'How many strictly positive numbers are in [-1,0,1,1]?',
    '2/two',
  ],
  [
    'flags',
    'Which os slice contains command-line arguments including the program name?',
    'os.Args/Args',
  ],
  [
    'receive',
    'When a closed chan int is drained, what integer does the next receive yield?',
    '0/zero',
  ],
  [
    'health',
    'Which probe detects whether a stuck process needs restarting?',
    'liveness/live',
  ],
  [
    'unique',
    'How many distinct strings are in ["A","a","A"] with case-sensitive equality?',
    '2/two',
  ],
  [
    'mockstore',
    'Can two different concrete Go types satisfy the same interface independently?',
    'yes/true',
  ],
  ['audit', 'What does len(strings.Fields(" a   b c ")) yield?', '3/three'],
  ['rain', 'How much water fits across heights [2,0,0,2]?', '4/four'],
  [
    'schedule',
    'With 3 jobs and GOMAXPROCS equal to 8, how many workers should the course CPU policy choose?',
    '3/three',
  ],
  [
    'middleware',
    'A handler receives a derived context. Does cancelling the parent normally cancel the child?',
    'yes/true',
  ],
  ['phantom', 'If var p *Fault = nil, is any(p) == nil true?', 'no/false'],
  [
    'add',
    'In func cost(a, b int, price float64) float64, what type is b?',
    'int',
  ],
  [
    'merge',
    'Three complete inputs contain 2, 0 and 4 values. How many values should a lossless fan-in emit?',
    '6/six',
  ],
  [
    'filter',
    'How many values remain after keeping even integers from [-2,-1,0,2]?',
    '3/three',
  ],
  [
    'stream',
    'Which bytes type can collect writes in memory for a test?',
    'Buffer/bytes.Buffer',
  ],
  [
    'cli',
    'For os.Args equal to ["app","Ada"], what is len(os.Args[1:])?',
    '1/one',
  ],
  [
    'incident',
    'Four attempts start with a 100 ms delay and double each time. Fourth delay in ms?',
    '800/800ms',
  ],
  [
    'describe',
    'Does an interface with no methods accept an int value?',
    'yes/true',
  ],
  [
    'refactor',
    'If a refactor silently drops errors the caller used, has it preserved the contract?',
    'no/false',
  ],
  [
    'window',
    'After dropping the first rune, how many remain in "界🙂x"?',
    '2/two',
  ],
  ['tree', 'A root has two leaf children. Height in nodes?', '2/two'],
  [
    'escape',
    'Does taking a local address alone guarantee a heap allocation?',
    'no/false',
  ],
  [
    'jsonReply',
    'Which JSON literal does a nil slice encode to under encoding/json by default?',
    'null',
  ],
  [
    'snapshot',
    'A shallow copy of a slice of maps is made. Can changing a shared map be visible through both slices?',
    'yes/true',
  ],
  ['sum', 'What is the sum of integers 1 through 5 inclusive?', '15'],
  [
    'retry',
    'Which context constructor sets a deadline relative to now? Give the function name.',
    'WithTimeout/context.WithTimeout',
  ],
  ['clone', 'For s := []int{1,2,3}, what is len(s[1:1])?', '0/zero'],
  [
    'cleanup',
    'Does a deferred call run when the enclosing function returns early normally?',
    'yes/true',
  ],
  [
    'wallet',
    'A pointer receiver adds 4 to a balance of 6. What balance does the caller see?',
    '10/ten',
  ],
  [
    'sqlquery',
    'Which database/sql cursor method reports iteration errors after the Next loop?',
    'Err/rows.Err()/Err()',
  ],
  ['boundsLab', 'A slice has length 7. Largest valid element index?', '6/six'],
  [
    'search',
    'A binary search halves 32 candidates until one remains. How many exact halvings?',
    '5/five',
  ],
  ['collect', 'Does clear(s) on a slice change its length?', 'no/false'],
  [
    'project',
    'Which HTTP status signals successful processing with no content?',
    '204',
  ],
  ['even', 'Is -14 divisible by 2 without remainder?', 'yes/true'],
  ['square', 'A worker returns n*n for n=-8. What result comes back?', '64'],
  [
    'find',
    'When a map lacks a string key, is ok true in the two-result lookup?',
    'no/false',
  ],
  [
    'table',
    'For a minimum age of 18, what is the largest disallowed integer age?',
    '17',
  ],
  [
    'reflecttags',
    'Which reflect.Type method returns the count of struct fields?',
    'NumField/NumField()',
  ],
  [
    'pair',
    'For [3,3] and target 6, give the two zero-based indices separated by a comma.',
    '0,1/0, 1',
  ],
  [
    'allocations',
    'Which strconv function appends a signed integer in a chosen base to a byte slice?',
    'AppendInt/strconv.AppendInt',
  ],
  [
    'limiter',
    'A gate holds three permits. Two are in use. How many more acquisitions can succeed without release?',
    '1/one',
  ],
  ['clamp', 'Clamp -9 to the inclusive range [-4,4].', '-4'],
  [
    'config',
    'Is syntactically valid JSON sufficient to guarantee required configuration fields are present?',
    'no/false',
  ],
  [
    'observe',
    'A counter starts at 8 and records 3 new events. New value?',
    '11',
  ],
  [
    'label',
    'In an expression switch without an explicit expression, which boolean value is implied?',
    'true',
  ],
  [
    'server',
    'Can two concurrent requests enter the same net/http handler at the same time?',
    'yes/true',
  ],
]
function initial() {
  return { placement: [], skills: {}, turn: 0, final: 0 }
}
function matches(value, answers) {
  if (answers === 'application/json')
    return value.trim().toLowerCase() === answers
  return answers
    .split('/')
    .some(
      (a) =>
        a.trim() === value.trim() ||
        (/^(yes|no|true|false|[a-z]{2,})$/i.test(a) &&
          a.toLowerCase() === value.trim().toLowerCase()),
    )
}
function level(s, history, id) {
  const r = s.skills[id] || {}
  const h = history[id] || {}
  if (!r.recall) return 0
  if (!h.passes) return r.edge ? 2 : 0
  if (!r.edge) return r.edgeMiss ? 1 : r.misses ? 2 : 3
  if (!h.independent || r.redo) return 3
  return r.taught ? 5 : 4
}
function map(s, history) {
  const levels = lessons.map((l) => level(s, history, l.id))
  const total = levels.reduce((a, b) => a + b, 0)
  const lines = [
    'Go mastery · ' +
      Math.floor((100 * total) / (5 * lessons.length)) +
      '% · ' +
      levels.filter((v) => v === 5).length +
      '/75 at level 5',
    '0 insufficient evidence · 1 revisit · 2 follows · 3 guided · 4 independent · 5 self-reviewed explanation',
  ]
  for (const track of new Set(lessons.map((l) => l.track))) {
    const group = lessons.filter((l) => l.track === track)
    lines.push(track.toUpperCase())
    for (const l of group) {
      const n = level(s, history, l.id)
      lines.push('█'.repeat(n) + '░'.repeat(5 - n) + ' ' + n + '/5  ' + l.name)
    }
  }
  const weak = lessons
    .filter((l) => s.skills[l.id]?.misses)
    .sort((a, b) => s.skills[b.id].misses - s.skills[a.id].misses)
    .slice(0, 5)
  lines.push('Most missed · ' + (weak.map((l) => l.title).join(', ') || 'none'))
  lines.push(
    'Final · ' +
      s.final +
      '/' +
      final.length +
      ' · Server practical ' +
      (s.complete ? 'passed' : 'pending'),
  )
  lines.push(
    'Projects · ' +
      Object.entries(s.projects || {})
        .map(
          ([id, status]) =>
            id + ' (' + (status.independent ? 'independent' : 'practice') + ')',
        )
        .join(', '),
  )
  return lines.join('\n')
}
const intervals = [1, 3, 7, 14, 30]
function next(s, history, now = Date.now(), ongoing = false) {
  if (s.placement.length < placement.length) {
    const [id, prompt, answer] = placement[s.placement.length]
    return { kind: 'placement', id, prompt, answer }
  }
  const due = lessons
    .filter(
      (l) => s.skills[l.id]?.reviewAt <= now && level(s, history, l.id) === 5,
    )
    .sort((a, b) => s.skills[a.id].reviewAt - s.skills[b.id].reviewAt)[0]
  // A growing backlog must not starve the next skill or interrupt the mixed final.
  const incomplete = lessons.filter((l) => level(s, history, l.id) < 5)
  const canReview =
    (s.complete && ongoing) ||
    (incomplete.length &&
      (s.turn % 5 === 0 || !incomplete.some((l) => history[l.id]?.passes)))
  if (due && canReview) {
    const q = bank[due.id]
    const edge = s.skills[due.id].spacing % 2 === 0
    return {
      kind: 'retention',
      id: due.id,
      prompt: edge ? q.edge : q.recall,
      answer: edge ? q.result : q.answer,
      scheduled: true,
    }
  }
  const ready = incomplete.filter((l) => {
    const r = s.skills[l.id]
    return history[l.id]?.passes && (!r || r.due <= s.turn || r.time <= now)
  })
  // Revisit older material between new lessons. Do not immediately repeat a revealed answer.
  ready.sort(
    (a, b) => (s.skills[a.id]?.due ?? s.turn) - (s.skills[b.id]?.due ?? s.turn),
  )
  // Interleave delayed retrieval. If only the last skill is cooling down,
  // use two other topics instead of making the learner wait overnight.
  const older = lessons
    .filter((l) => level(s, history, l.id) === 5)
    .sort((a, b) => s.skills[a.id].due - s.skills[b.id].due)
  const prior = older[0]
  const blocked =
    !ready.length && incomplete.every((l) => history[l.id]?.passes)
  if (
    incomplete.length &&
    prior &&
    (blocked ||
      (!s.skills[prior.id].reviewAt &&
        s.turn - s.skills[prior.id].due >= 16 &&
        s.turn % 5 === 0))
  ) {
    const { id } = prior
    return {
      kind: 'retention',
      id,
      prompt: bank[id].edge,
      answer: bank[id].result,
    }
  }
  if (ready.length) {
    const { id } = ready[0]
    const r = s.skills[id] || {}
    const q = bank[id]
    if (!r.recall)
      return { kind: 'recall', id, prompt: q.recall, answer: q.answer }
    if (!r.edge) return { kind: 'edge', id, prompt: q.edge, answer: q.result }
    if (level(s, history, id) < 4) return { kind: 'code', id }
    return {
      kind: 'teach',
      id,
      prompt:
        'Teach a beginner how this works. Give a concrete example and explain when it fails.',
      rubric: q.rubric,
    }
  }
  if (incomplete.length) {
    const first = incomplete.find((l) => !history[l.id]?.passes)
    return first ? { kind: 'learn', id: first.id } : { kind: 'wait' }
  }
  if (s.complete) return { kind: 'complete' }
  if (s.final === final.length) return { kind: 'practical', id: 'server' }
  const [id, prompt, answer] = final[s.final]
  return { kind: 'final', id, prompt, answer }
}
function record(s, task, correct, now = Date.now()) {
  const { kind, id } = task
  if (kind === 'placement') {
    s.placement.push(correct)
    return
  }
  s.turn++
  if (kind === 'practical' && correct) {
    s.complete = true
    return
  }
  if (kind === 'final' && correct) {
    s.final++
    return
  }
  const r = (s.skills[id] ||= {})
  if (!correct) {
    r.misses = (r.misses || 0) + 1
    r.taught = false
    if (kind === 'recall' || kind === 'final') r.recall = false
    if (kind !== 'teach') r.edge = false
    if (kind === 'edge') r.edgeMiss = true
    if (['code', 'practical', 'final', 'retention'].includes(kind))
      r.redo = true
    if (kind === 'final' || kind === 'practical') s.final = 0
    s.complete = false
  } else if (kind === 'code') r.redo = false
  else if (kind === 'teach') r.taught = true
  else if (kind !== 'retention') r[kind] = true
  if (!correct) {
    delete r.reviewAt
    r.spacing = 0
    r.retained = false
  } else if (
    kind === 'teach' ||
    (kind === 'retention' && (task.scheduled || !r.reviewAt))
  ) {
    r.spacing =
      kind === 'teach'
        ? 0
        : Math.min((r.spacing || 0) + 1, intervals.length - 1)
    r.retained = !!task.scheduled
    r.reviewAt = now + intervals[r.spacing] * 86400000
  }
  const gap = !correct || kind === 'recall' ? 2 : 0
  r.due = s.turn + gap
  r.time = now + gap * 12 * 60 * 60 * 1000
}
module.exports = {
  initial,
  level,
  next,
  map,
  record,
  matches,
  placement,
  final,
}

function summary(s, history, id) {
  const label = s.complete
    ? 'Mastery complete · 75/75'
    : s.placement.length < placement.length
      ? 'Mastery · Start placement (' + s.placement.length + '/5)'
      : (id ? 'This skill · ' + level(s, history, id) + '/5 · ' : '') +
        'Mastery · ' +
        lessons.filter((l) => level(s, history, l.id) === 5).length +
        '/75'
  return {
    profile: s.path,
    dashboard: require('./journey').dashboard(s, history),
    label,
    complete: !!s.complete,
    placement: s.placement.length < placement.length,
  }
}

async function tutor(ui, state, history, save, launch, showMap) {
  const persist = async (task, correct) => {
    record(state, task, correct)
    await save(state)
  }
  while (state.placement.length < placement.length) {
    const task = next(state, history, Date.now(), true)
    const reply = await ui.showInputBox({
      title:
        'Placement · ' +
        (state.placement.length + 1) +
        '/5 · One short answer at a time',
      prompt: task.prompt,
      placeHolder: 'Type an answer or ? if unsure. Esc saves your place.',
    })
    if (reply === undefined) return
    await persist(task, matches(reply, task.answer))
    if (state.placement.length === placement.length) {
      const missed = placement.filter((_, i) => !state.placement[i])
      const first = missed[0] || placement[0]
      showMap()
      const detail = placement
        .map(
          ([id, , answer], i) =>
            lessons.lookup(id).title +
            ' · ' +
            (state.placement[i]
              ? 'correct'
              : 'review · ' + answer.split('/')[0]),
        )
        .join('\n')
      const pick = await ui.showInformationMessage(
        'Placement · ' + state.placement.filter(Boolean).length + '/5',
        {
          modal: true,
          detail:
            detail +
            '\n\n' +
            (missed.length
              ? 'Suggested starting point · ' + lessons.lookup(first[0]).name
              : 'Continue with your current lesson.') +
            '\nPlacement does not award mastery.',
        },
        ...(missed.length ? ['Practice suggested lesson'] : []),
        'Keep current lesson',
        'Begin checks',
      )
      if (pick === 'Practice suggested lesson')
        return launch({ kind: 'learn', id: first[0] })
      if (pick !== 'Begin checks') return
    }
  }
  for (;;) {
    const task = next(state, history, Date.now(), true)
    const { kind, id, prompt, answer } = task
    if (kind === 'complete') return showMap()
    if (kind === 'wait')
      return ui.showInformationMessage(
        'Review is spaced out. Return in 24 hours or practice other lessons.',
      )
    const lesson = lessons.lookup(id)
    const title = lesson.name
    if (['code', 'practical', 'learn'].includes(kind)) {
      const text =
        kind === 'practical'
          ? 'Final practical · Build a concurrent HTTP server'
          : (kind === 'learn'
              ? 'Next guided exercise · '
              : 'Independent coding check · ') + title
      const choice = await ui.showInformationMessage(
        text,
        {
          modal: true,
          detail:
            kind === 'learn'
              ? 'Pass this exercise before the recall check.'
              : 'Work in a fresh folder without hints. Run the check, then Submit a pass. A failed run schedules another review. Your previous file stays intact.',
        },
        'Open exercise',
      )
      if (choice) await launch(task)
      return
    }
    const heading =
      kind === 'final'
        ? 'Mixed final · ' + (state.final + 1) + '/' + final.length
        : (kind === 'teach'
            ? 'Teach it back'
            : kind === 'edge'
              ? 'Boundary case'
              : 'Recall') +
          ' · ' +
          title
    let ok = false,
      detail,
      coached = false
    if (kind === 'teach') {
      const text = await ui.showInputBox({
        title: heading,
        prompt,
        placeHolder:
          'Your explanation stays local and is discarded after comparison.',
        validateInput: (value) =>
          value.trim().split(/\s+/).length < 8
            ? 'Include the rule, an example and a failure case.'
            : undefined,
      })
      if (text === undefined) return
      const pick = await ui.showInformationMessage(
        'Self-review · Did you explain every point and give a working example?',
        {
          modal: true,
          detail:
            text +
            '\n\nCheck your explanation against this guide\n' +
            task.rubric,
        },
        'I covered all points',
        'Review again',
      )
      if (!pick) {
        await persist(task, false)
        return
      }
      ok = pick === 'I covered all points'
      detail = ok ? 'Explanation self-reviewed.' : task.rubric
    } else {
      for (let attempt = 0; attempt < 2; attempt++) {
        const response = await ui.showInputBox({
          title: heading,
          prompt: attempt ? bank[id].rubric + '  ' + prompt : prompt,
          placeHolder:
            kind === 'final'
              ? 'Answer from memory. Esc saves your place.'
              : 'Short answer · ? for answer · easier for help · harder for code',
        })
        if (response === undefined) {
          if (attempt) await persist(task, false)
          return
        }
        const request = response.trim().toLowerCase()
        if (kind !== 'final' && request === 'harder') {
          if (attempt) await persist(task, false)
          return launch({ kind: 'code', id })
        }
        if (kind !== 'final' && request === 'easier') {
          await ui.showInformationMessage(
            title,
            { modal: true, detail: lesson.concept + '\n\n' + lesson.example },
            'Try again',
          )
          if (!attempt) continue
        }
        ok = matches(response, answer)
        coached = attempt > 0
        if (ok || ['?', 'just tell me'].includes(request) || kind === 'final')
          break
        // A prompted correction is practice, never independent evidence.
      }
      detail = 'Expected · ' + answer + '\n' + bank[id].rubric
    }
    if (coached && ok) {
      detail = 'Correct with help. Try again later from memory.\n' + detail
      ok = false
    }
    await persist(task, ok)
    const retry = !ok ? ' · Review scheduled' : ''
    const result = await ui.showInformationMessage(
      (ok ? 'Recorded' : 'Revisit') + ' · ' + title + retry,
      {
        modal: true,
        detail:
          detail +
          '\n\nLevel ' +
          level(state, history, id) +
          '/5' +
          (kind === 'final' && !ok
            ? ' · Rebuild this skill before restarting the mixed final.'
            : ''),
      },
      'Next check',
      'Skill map',
    )
    if (result === 'Skill map') return showMap()
    if (result !== 'Next check') return
  }
}
module.exports.summary = summary
module.exports.tutor = tutor
