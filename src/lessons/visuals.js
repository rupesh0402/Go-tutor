// Deterministic illustrations. Never infer scheduling, storage addresses or GC timing.
const scenes = {
  'Value copies': [
    'x := 10\nx = 10',
    'y := x\nx = 10    y = 10',
    'x = 20\nx = 20    y = 10\nOnly x changes.',
  ],
  'Call stack': [
    'main → add(2, 5)',
    'main waits\n└─ add: a = 2, b = 5',
    'return 7\nThe add frame ends.',
    'main receives 7\nOnly a printing call writes output.',
  ],
  'Block scope': [
    'price := 5\nouter → 5',
    '{ price := 8 }\nouter → 5   inner → 8',
    'Leave block\nouter → 5   inner name out of scope',
  ],
  Pointers: [
    'n := 4\nn [ 4 ]',
    'p := &n\np ───→ n [ 4 ]',
    '*p = 7\np ───→ n [ 7 ]',
  ],
  'Array and slice': [
    'a := [3]int{1,2,3}\na [ 1 | 2 | 3 ]',
    's := a[1:2]\ns → [ 2 ]   len 1   cap 2',
    's = append(s, 9)\ns → [ 2 | 9 ]   len 2   cap 2\na [ 1 | 2 | 9 ]',
    's = append(s, 8)\ns → [ 2 | 9 | 8 ] in new storage\na [ 1 | 2 | 9 ]',
  ],
  'Map lookup': [
    'm := map[string]int{"tea":0}',
    'v, ok := m["tea"]\n0  true   stored zero',
    'v, ok = m["milk"]\n0  false   missing key',
  ],
  Recursion: [
    'sum(2) waits for sum(1)',
    'sum(2)\n└─ sum(1) waits for sum(0)',
    'sum(0) returns 0 at the base case',
    'sum(1) returns 1 + 0',
    'sum(2) returns 2 + 1 = 3',
  ],
  'Interface values': [
    'var err error\nno dynamic type • no value\nerr == nil',
    'var p *Fault\np == nil\n*Fault implements error',
    'err = p\ntype *Fault • value nil\nerr != nil',
  ],
  'Goroutines and channels': require('./traces')
    .trace('square')
    .map((x) => x.join('\n')),
  Deadlock: [
    'Unbuffered channel\nmain tries to send 7',
    'main waits for a receiver.\nThe receive is on the next line.',
    'main cannot reach it.\nNo other goroutine can progress.',
    'Repair: start a receiver first in another goroutine and coordinate shutdown.',
  ],
  'Data race': [
    'Shared n = 0\nTwo workers run n++ without a lock.',
    'One possible outcome\nA reads 0   B reads 0',
    'A writes 1   B writes 1\nOne update is lost.',
    'Protect the full update with one shared mutex.\nA: 0 → 1   B: 1 → 2',
  ],
  'Memory and collection': require('./traces')
    .trace('collect')
    .map((x) => x.join('\n')),
}
const topics = Object.keys(scenes)
const groups = [
  'mean even',
  'add',
  'bill clamp label',
  'bump area wallet',
  'positive filter clone batch',
  'count find',
  'tree coins',
  'describe typed phantom',
  'receive send pool merge square',
  'blocked',
  'parallel lostwrites',
  'retain escape collect allocations',
]
function preferred(id) {
  return Math.max(
    0,
    groups.findIndex((g) => g.split(' ').includes(id)),
  )
}
module.exports = { scenes, topics, preferred }
