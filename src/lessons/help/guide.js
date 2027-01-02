const { examples, program } = require('../catalog/foundations')
const bank = require('../catalog/exam')
const lessons = require('../../lesson')
const needs = {
  add: 'hello',
  bill: 'add',
  mean: 'add bill',
  even: 'add',
  clamp: 'even',
  label: 'clamp',
  sum: 'bill clamp',
  positive: 'sum',
  filter: 'positive even',
  clone: 'filter',
  letters: 'positive label',
  count: 'positive',
  find: 'count',
  bump: 'bill',
  area: 'add',
  cli: 'find label',
  receive: 'sum',
  invoice: 'mean positive find',
  audit: 'count letters',
  batch: 'clone',
  window: 'letters',
  wallet: 'bump area',
  describe: 'area',
  typed: 'describe bump',
  parse: 'cli',
  unique: 'count',
  square: 'receive',
  send: 'square',
  parallel: 'square',
  pool: 'parallel send',
  merge: 'pool',
  retry: 'send parse',
  reader: 'parse describe',
  cleanup: 'reader',
  stream: 'reader',
  flags: 'cli stream',
  table: 'clamp',
  config: 'parse reader',
  transaction: 'parse describe',
  boundsLab: 'clone',
  assertion: 'describe',
  reflecttags: 'assertion area',
  transform: 'unique',
  mockstore: 'describe parse',
  refactor: 'audit table',
  schedule: 'pool',
  retain: 'clone',
  escape: 'bump',
  collect: 'retain',
  allocations: 'filter retain',
  closedlab: 'receive',
  sqlquery: 'transaction',
  dedupe: 'count',
  quorum: 'clamp',
  health: 'even',
  incident: 'retry',
  project: 'stream',
  jsonReply: 'project',
  middleware: 'project send',
  client: 'jsonReply reader',
  cache: 'parallel count',
  limiter: 'parallel',
  observe: 'middleware',
  server: 'middleware parallel',
  snapshot: 'clone',
  phantom: 'typed',
  lostwrites: 'parallel',
  blocked: 'send',
  search: 'sum positive',
  tree: 'bump area',
  paths: 'count filter',
  coins: 'sum filter',
  rain: 'positive clamp',
  pair: 'find',
}
function prerequisites(id) {
  return (needs[id] || '').split(' ').filter(Boolean).map(lessons.lookup)
}
// Reference a relevant public API even when the test harness imports unrelated packages.
const references = {
  invoice: 'math.Round',
  audit: 'strings.Fields',
  batch: 'builtin.append',
  window: 'unicode/utf8.DecodeRuneInString',
  wallet: 'sync.Mutex.Lock',
  describe: 'fmt.Stringer',
  typed: 'builtin.error',
  parse: 'errors.Is',
  unique: 'builtin.comparable',
  square: 'builtin.close',
  send: 'context.Context',
  parallel: 'sync.Mutex',
  pool: 'sync.WaitGroup',
  merge: 'sync.WaitGroup.Wait',
  retry: 'time.NewTimer',
  reader: 'io.Reader',
  cleanup: 'io.Closer',
  stream: 'io.Copy',
  flags: 'flag.FlagSet',
  table: 'testing.T.Run',
  config: 'os.ReadFile',
  transaction: 'database/sql.Tx',
  boundsLab: 'builtin.len',
  assertion: 'builtin.any',
  reflecttags: 'reflect.StructTag.Lookup',
  transform: 'slices.Clone',
  mockstore: 'context.Context',
  refactor: 'strings.Fields',
  schedule: 'runtime.Gosched',
  retain: 'bytes.Clone',
  escape: 'builtin.new',
  collect: 'runtime.GC',
  allocations: 'testing.AllocsPerRun',
  closedlab: 'builtin.close',
  sqlquery: 'database/sql.DB.QueryContext',
  dedupe: 'sync.Map.LoadOrStore',
  quorum: 'builtin.len',
  health: 'net/http.Handler',
  incident: 'time.Duration',
  project: 'net/http.ResponseWriter',
  jsonReply: 'encoding/json.Encoder.Encode',
  middleware: 'net/http.HandlerFunc',
  client: 'net/http.Client.Do',
  cache: 'time.Time.Before',
  limiter: 'sync.Mutex',
  observe: 'time.Since',
  server: 'net/http.Server.Shutdown',
  snapshot: 'slices.Clone',
  phantom: 'builtin.error',
  lostwrites: 'sync.Mutex',
  blocked: 'context.WithCancel',
  search: 'sort.Search',
  tree: 'builtin.new',
  paths: 'builtin.append',
  coins: 'builtin.min',
  rain: 'builtin.max',
  pair: 'builtin.make',
}
const walk = {
  hello: [
    'Start main',
    'Print writes Go without a line break',
    'Println writes ! and ends the line',
    'Println starts the next line with Next',
  ],
  add: [
    'main calls double(4) before it can print anything',
    'A new call gets its own n = 4',
    'n + n evaluates to 8',
    'return sends 8 back. This call ends and its local n goes out of scope.',
    'main resumes. Println receives 8 and writes it on one line.',
  ],
  bill: [
    'outer price = 5, fee = 3',
    'inner price = 8, outer price still 5',
    '8 + 3 → 11',
    'leave block → price is 5 again',
  ],
  mean: ['7 / 2 → 3 → 3.0', 'float64(7) → 7.0 → 7.0 / 2 → 3.5'],
  sum: [
    'Start with total = 0',
    'i = 1 → total = 1',
    'i = 2 → total = 3',
    'i = 3 → total = 6',
    'i = 4 → condition false → stop',
  ],
}
function guide(l, history) {
  const e = examples[l.id]
  const gaps = prerequisites(l.id).filter((p) => !history[p.id]?.passes)
  const frames = [...(require('../learning/journey').intro[l.id] || [])]
  if (gaps.length)
    frames.push([
      'Useful background · Review basics',
      gaps.map((p) => p.name).join('\n'),
    ])
  frames.push([e?.[0] || l.title, l.concept])
  if (e)
    frames.push(
      ['Read the syntax', e[1]],
      ['What changes if you write it differently?', e[2]],
    )
  if (l.signature)
    frames.push(['Read the contract', l.signature + '\n' + l.goal])
  frames.push([
    'Predict the result before continuing',
    e ? program(l.id).split('\n').slice(1).join('\n') : l.example,
  ])
  for (const [i, text] of (walk[l.id] || []).entries())
    frames.push(['Follow the values · ' + (i + 1), text])
  if (e)
    frames.push(['Compare the output', e[4]], ['Break it and repair it', e[5]])
  if (e?.[8]) frames.push(['Check the change', e[8].changed + '\n' + e[1]])
  frames.push(
    ...(require('../catalog/traces').trace(l.id) || []),
    ['Reason through a boundary', bank[l.id].edge],
    ['Check your reasoning', bank[l.id].result + ' · ' + bank[l.id].rubric],
  )
  frames.push(
    [
      'Read the documentation',
      'In the terminal run go doc ' +
        (e?.[6] || references[l.id]) +
        '. Read the inputs, results and failure behavior. What happens at the boundary?',
    ],
    [
      'Plan your own attempt',
      'Write one ordinary input and one boundary input. Predict the outputs. Split the work into small steps and test each step.\n' +
        l.task,
    ],
    [
      'Explain without looking',
      'Close the example. Explain the rule, trace a new input and name one mistake. Use Mastery for an independent check.',
    ],
  )
  return frames
}
const syntax = [
  [
    /^\/\//,
    'A comment documents intent. Removing an ordinary comment leaves execution unchanged.',
  ],
  [
    /^package /,
    'This file belongs to a package. An executable uses package main. Go requires the package clause before imports and declarations.',
  ],
  [
    /^import /,
    'Import makes a package available in this file. The path is quoted. Remove the import while keeping its uses and the name becomes undefined.',
  ],
  [
    /^const /,
    'This name stands for a constant. Go rejects assignments to it after declaration.',
  ],
  [
    /^var /,
    'var declares a variable. Without an initializer it starts at the zero value of its type.',
  ],
  [
    /^return\b/,
    'Return evaluates its expressions and ends this function. Results go to the caller. Printing is a separate operation.',
  ],
  [
    /^for\b.*range/,
    'range visits elements. For a slice the first result is the index and the second is a copy of the value. A channel yields one value at a time until drained.',
  ],
  [
    /^for\b/,
    'A loop repeats its body. Trace the first test and update. Without progress toward a false condition or a break it may never stop.',
  ],
  [
    /^if\b/,
    'The body runs only when the condition is true. Try a value exactly on the boundary.',
  ],
  [
    /^switch\b/,
    'The first matching case runs. Without a match, default runs if present.',
  ],
  [
    /^defer\b/,
    'Arguments are evaluated now. The call runs when the function exits, in reverse order among deferred calls.',
  ],
  [
    /^go\s/,
    'This starts a goroutine. Decide who waits for it and what makes it stop.',
  ],
  [
    /^}/,
    'This brace ends a block. Variables declared only inside it disappear from scope.',
  ],
  [
    /:=/,
    'A short declaration initializes variables. Go infers types from the right side. At least one name must be new in this block. An inner declaration can hide an outer variable.',
  ],
  [
    /\bPrintln\(/,
    'Println writes values and ends the output line. Removing the call removes that output.',
  ],
  [
    /\+=|-=|\+\+|--/,
    'This updates existing storage. Compare its value before and after one pass.',
  ],
  [
    /==|!=/,
    'This compares two values and yields a boolean. A single equals sign assigns a value.',
  ],
  [
    /=/,
    'Assignment changes an existing value. The new expression must fit the declared type.',
  ],
  [
    /\(/,
    'Follow the arguments into the called function. Read the declaration to see what it returns and whether it can fail.',
  ],
]
function explainLine(text, info, l) {
  const line = text.trim()
  const name = line.match(/^func\s+(\w+)/)?.[1]
  const shape = info['shape:' + name]
  if (name && shape)
    return (
      'func declares ' +
      name +
      '. Parameters receive arguments in order. Input types: ' +
      (shape.inputs?.join(', ') || 'none') +
      '. Result types: ' +
      (shape.outputs?.join(', ') || 'none') +
      '. ' +
      (name === 'main'
        ? 'Execution starts here after package initialization.'
        : l.signature?.startsWith('func ' + name + '(')
          ? examples[l.id]?.[1] || l.concept
          : 'The caller supplies one argument for each parameter.')
    )
  return (
    syntax.find(([p]) => p.test(line))?.[1] ||
    'Read this line in context. ' + l.concept
  )
}
module.exports = { guide, prerequisites, explainLine }
