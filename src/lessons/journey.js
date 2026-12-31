const lessons = require('../lesson')
const mastery = require('./mastery')
const stages = [
  ['Your first program', 'hello', 'Save, run and explain your first program.'],
  [
    'Values and calls',
    'add',
    'Trace arguments into a function and return a value.',
  ],
  [
    'Variables and types',
    'bill mean',
    'Trace a call and keep fractional results.',
  ],
  [
    'Control flow',
    'even clamp label sum',
    'Test below, at and above each threshold.',
  ],
  [
    'Collections',
    'positive filter clone letters count find audit batch window',
    'Transform a list without changing its owner.',
  ],
  [
    'Types and behavior',
    'bump area wallet describe typed assertion reflecttags',
    'Choose between copying and mutating a value.',
  ],
  [
    'Professional Go',
    'cli invoice parse unique reader cleanup stream flags table boundsLab transform mockstore refactor',
    'Ship a tested command with useful errors.',
  ],
  [
    'Data and storage',
    'config transaction sqlquery',
    'Keep data valid across storage failures.',
  ],
  [
    'Concurrency',
    'receive square send parallel pool merge retry schedule closedlab',
    'Shut down workers when the caller cancels.',
  ],
  [
    'HTTP services',
    'project jsonReply middleware client server',
    'Serve and test a complete request.',
  ],
  [
    'Production engineering',
    'retain escape collect allocations dedupe quorum health incident cache limiter observe snapshot phantom lostwrites blocked',
    'Explain a failure, reproduce it and prove the repair.',
  ],
  [
    'Algorithms and design',
    'search tree paths coins rain pair',
    'Solve an unfamiliar problem and justify its cost.',
  ],
].map(([title, ids, goal], index) => ({
  index,
  title,
  ids: ids.split(' '),
  goal,
}))
const paths = {
  beginner: [
    'New to programming',
    'hello',
    'Start with files and values. Each example builds on the last.',
  ],
  programmer: [
    'Coming from another language',
    'add',
    'Follow typed inputs, explicit conversions and errors returned as values.',
  ],
  returning: [
    'Returning to programming',
    'invoice',
    'Use combined exercises to find gaps, then revisit the individual skills.',
  ],
  backend: [
    'Backend development',
    'cli',
    'Move from command arguments through storage and concurrency to HTTP.',
  ],
  interview: [
    'Interview preparation',
    'search',
    'Trace the algorithm on paper. Test empty inputs and explain time and memory costs.',
  ],
  advanced: [
    'Advanced practice',
    'snapshot',
    'Start from a failing incident. Gather evidence before changing code.',
  ],
}
const intro = {
  hello: [
    [
      'Find your workspace',
      'A folder groups files. The editor changes a file in memory. Save writes those changes to disk. A terminal is a place to type commands. Select Terminal here to open one in the right folder.',
    ],
    [
      'Meet the compiler',
      'Source code is text in main.go. Go builds it into instructions your computer can run. Comments starting with // are notes. If those are your only lines, Go reaches the end of the file (EOF) looking for package main.',
    ],
    [
      'See your first result',
      'Type the program below the comments. Save, then enter go run main.go in Terminal. Read the output. Run and Check grades the open editor. Later lessons use go test -v to call your functions.',
    ],
  ],
  add: [
    [
      'Start with values',
      '10 is a whole number (int). "10" is text (string). 10 + 2 makes 12 while "10" + "2" joins text into "102". A type tells Go which operations make sense.',
    ],
    [
      'Give a value a name',
      'Inside main, var apples int = 3 names storage for a whole number. apples = 4 replaces its value. A function parameter is a local name whose starting value comes from the caller.',
    ],
    [
      'Why make a function?',
      'Two counters track apples and pears. We need their total in several places. A function gives that calculation a name. Its caller supplies the numbers each time.',
    ],
  ],
  bill: [
    [
      'Trace the call',
      'The test calls bill(4, 3). Go assigns 4 to price and 3 to qty. Multiplying gives 12 before the fixed fee. Locals inside bill exist for this call.',
    ],
  ],
  cli: [
    [
      'Read arguments',
      'A terminal passes words to the program as strings. os.Args[0] is the program name. A test can pass a slice directly to your function without launching a terminal.',
    ],
  ],
  reader: [
    [
      'Follow a Go module',
      'go.mod identifies the module. Files in a folder can share a package. Imports refer to package paths. Read go doc io.Reader and look for the method signature.',
    ],
  ],
  transaction: [
    [
      'Understand a database write',
      'SQL describes changes to tables. A transaction groups changes. Commit asks the database to keep them together. Rollback asks it to discard unfinished work.',
    ],
  ],
  project: [
    [
      'Follow a request',
      'A client sends a method and path. A handler reads that request, sets response headers and writes a status and body. A test recorder captures the response in memory.',
    ],
  ],
}
const glossary = {
  file: 'A named collection of saved data. A .go file contains Go source text.',
  terminal:
    'A window where you type commands. Each terminal has its own current folder.',
  compiler:
    'A tool that checks Go source and translates it into executable instructions.',
  package:
    'A group of Go files compiled together. Executables use package main.',
  module: 'A collection of packages with a path and a go.mod file.',
  variable:
    'Named storage for a value of one type. Use = to assign a new value.',
  constant:
    'A fixed value known at compile time. A constant cannot be reassigned.',
  type: 'The set of possible values and operations. int stores whole numbers and bool stores true or false.',
  argument:
    'A value or expression supplied at a call. In double(4), 4 is an argument.',
  parameter:
    'A name in a declaration that receives an argument. In double(n int), n is a parameter.',
  return:
    'Finish the current function and send results to its caller. Printing is separate.',
  scope:
    'Where a name can be used. Inner blocks can introduce their own names.',
  slice:
    'A view of part of an array with a length and capacity. Views may share storage.',
  map: 'A lookup table from keys to values. The second lookup result reports presence.',
  pointer:
    'A value that holds an address. &x takes an address and *p follows it.',
  interface:
    'A type defined by required behavior. A concrete type can satisfy it implicitly.',
  nil: 'The zero value for a pointer, map, slice, function, channel or interface.',
  error:
    'A value describing a failure. Check err before using results that require success.',
  goroutine: 'An independently scheduled function execution started by go.',
  channel: 'A typed path for sending and receiving values between goroutines.',
  race: 'Unsynchronized concurrent access to the same memory with at least one write.',
  deadlock:
    'Work cannot proceed because the participants are waiting on one another.',
  test: 'A function that compares observed behavior with an expectation. Run go test -v.',
  API: 'A contract for how other code or clients can interact with a component.',
  JSON: 'Text representing objects, arrays and simple values for exchanging data.',
  SQL: 'A language used to query and change relational tables.',
}
function stage(id) {
  return stages.find((s) => s.ids.includes(id))
}
// A chosen path prioritizes its curriculum without removing access to any lesson.
const priority = {
  beginner: stages.flatMap((s) => s.ids).join(' '),
  programmer:
    'add bill mean even clamp label sum positive filter clone letters count find bump area cli receive describe typed parse unique table',
  returning:
    'invoice audit batch window wallet describe typed parse unique table refactor',
  backend:
    'cli parse describe reader cleanup stream flags table config transaction sqlquery project jsonReply middleware client receive square send parallel pool merge retry cache limiter observe server',
  interview:
    'search tree paths coins rain pair snapshot phantom lostwrites blocked',
  advanced:
    'snapshot phantom lostwrites blocked boundsLab assertion reflecttags transform mockstore refactor schedule retain escape collect allocations closedlab sqlquery dedupe quorum health incident',
}
function route(path) {
  if (!Object.hasOwn(priority, path)) return lessons
  return Array.from(
    new Set([...priority[path].split(' ').map(lessons.lookup), ...lessons]),
  )
}
function nextOnPath(path, id, history) {
  const order = route(path)
  const pos = order.findIndex((l) => l.id === id)
  return order
    .slice(pos + 1)
    .concat(order.slice(0, pos))
    .find((l) => !history[l.id]?.passes)
}
function dashboard(state, history, now = Date.now()) {
  const levels = Object.fromEntries(
    lessons.map((l) => [l.id, mastery.level(state, history, l.id)]),
  )
  const due = lessons
    .filter((l) => state.skills[l.id]?.reviewAt <= now)
    .sort((a, b) => state.skills[a.id].reviewAt - state.skills[b.id].reviewAt)
  const independent = lessons.filter((l) => levels[l.id] >= 4).length
  const projects = require('../projects/catalog')
  const options = projects.catalog
    .map((p) => ({
      title: p.title,
      ...projects.readiness(p, state, history),
      done: state.projects?.[p.id],
    }))
    .sort((a, b) => a.after - b.after)
  const ready = options.filter((p) => !p.missing.length)
  const practice = options.find((p) => !p.untried.length && !p.done)
  const strong = lessons
    .filter((l) => levels[l.id] === 5 && state.skills[l.id].retained)
    .map((l) => l.title)
  const focus = lessons.filter(
    (l) =>
      state.skills[l.id]?.redo ||
      (state.skills[l.id]?.edgeMiss && !state.skills[l.id]?.edge),
  )
  const order = route(state.path)
  const next = order.find((l) => !history[l.id]?.passes)
  const advice = due.length
    ? 'Review ' + due[0].title + ' from memory. Its review is due.'
    : focus.length
      ? 'Revisit ' + focus[0].title + ' after a missed check.'
      : practice
        ? 'Try ' + practice.title + '. You passed its prerequisite lessons.'
        : next
          ? 'Try ' + next.name + ' next on your selected path.'
          : 'Choose Mastery for independent checks.'
  return {
    advice,
    strong,
    independent,
    ready: ready.length,
    total: options.length,
    due: due.map((l) => l.title),
    focus: focus.map((l) => l.title),
    stages: stages.map((s) => ({
      ...s,
      passed: s.ids.filter((id) => history[id]?.passes).length,
      independent: s.ids.filter((id) => levels[id] >= 4).length,
    })),
  }
}
module.exports = {
  route,
  nextOnPath,
  stages,
  stage,
  paths,
  glossary,
  intro,
  dashboard,
}
