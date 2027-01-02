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
  'Goroutines and channels': require('../catalog/traces')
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
  'Memory and collection': require('../catalog/traces')
    .trace('collect')
    .map((x) => x.join('\n')),
  'Print and Println': [
    'main begins\nOutput │',
    'fmt.Print("Go")\nOutput Go│',
    'fmt.Println("!")\nOutput Go!\n       │',
    'fmt.Println("Next")\nOutput Go!\n       Next\n       │',
  ],
  'Integer vs decimal division': [
    'n := 7\n7 ÷ 2 = 3½\nWhich operation keeps the half?',
    'Divide first\nn / 2 → 3 (int)\nThe fraction is gone.',
    'Convert the result\nfloat64(3) → 3.0\nChanging type cannot recover ½.',
    'Convert before dividing\nfloat64(n) → 7.0\n7.0 / 2 → 3.5',
    'Compare results\nfloat64(n/2) → 3.0\nfloat64(n)/2 → 3.5\nTry n = −7. Integers truncate toward zero.',
  ],
  'Remainder and equality': [
    'n := -5\n−5 = (−2 × 2) + (−1)',
    'n % 2 → −1\n−1 == 0 → false',
    'n = 0\n0 % 2 → 0\n0 == 0 → true',
  ],
  'Branch at a boundary': [
    'age := 18\nage ≥ 18 ?\n├ yes → adult\n└ no  → minor',
    '18 >= 18 → true\n→ adult\n  minor skipped',
    'Change >= to >\n18 > 18 → false\n  adult skipped\n→ minor',
  ],
  'Switch cases': [
    'switch n · n = 2\ncase 1, 2 → small\ndefault   → other',
    '2 matches the first case\n→ small\n  default skipped',
    'Try n = 3\n  no case matches\n→ other',
  ],
  'Loop and accumulator': [
    'Start\ni = 1    total = 0',
    '1 ≤ 3 → enter\ni = 1    total = 0 + 1 → 1',
    '2 ≤ 3 → enter\ni = 2    total = 1 + 2 → 3',
    '3 ≤ 3 → enter\ni = 3    total = 3 + 3 → 6',
    '4 ≤ 3 → stop\ni = 4    total = 6',
  ],
  'Count positive values': [
    '[-2 | 0 | 4]\ncount = 0',
    'index 0 → −2\n−2 > 0 → false\ncount = 0',
    'index 1 → 0\n0 > 0 → false\ncount = 0',
    'index 2 → 4\n4 > 0 → true\ncount = 1',
  ],
  'UTF-8 bytes and runes': [
    's := "A界"\nbytes  [41 | E7 95 8C]',
    'range at byte 0\n[41] → A\n1 byte · 1 rune',
    'range at byte 1\n[E7 95 8C] → 界\n3 bytes · 1 rune',
    'Total\nlen(s) → 4 bytes\nlen([]rune(s)) → 2 runes',
  ],
  'Map counters': [
    'make(map[string]int)\n{ }',
    'm["tea"]++\nmissing → 0 + 1\n{tea: 1}',
    'm["tea"]++\n1 + 1 → 2\n{tea: 2}',
    'Read m["milk"] → 0\n{tea: 2}\nReading leaves the map unchanged.',
  ],
  'Method receiver': [
    'b := Box{N: 3}\nb → [N 3]',
    'b.Size()\ncaller   → [N 3]\nreceiver → [N 3] (copy)',
    'return b.N\ncaller   → [N 3]\nresult   → 3',
  ],
  'Arguments and errors': [
    'choose([]string{})\nargs → [ ]',
    'len(args) == 0\nname → ""\nerr  → missing',
    'err != nil\nPrint the error and return.',
    'choose([]string{"Ada"})\nname → "Ada"\nerr  → nil\nPrint the name.',
  ],
}
const defaults = {
  hello: 'Print and Println',
  add: 'Call stack',
  bill: 'Block scope',
  mean: 'Integer vs decimal division',
  even: 'Remainder and equality',
  clamp: 'Branch at a boundary',
  label: 'Switch cases',
  sum: 'Loop and accumulator',
  positive: 'Count positive values',
  filter: 'Array and slice',
  clone: 'Array and slice',
  letters: 'UTF-8 bytes and runes',
  count: 'Map counters',
  find: 'Map lookup',
  bump: 'Pointers',
  area: 'Method receiver',
  cli: 'Arguments and errors',
  receive: 'Goroutines and channels',
  square: 'Goroutines and channels',
  blocked: 'Deadlock',
  lostwrites: 'Data race',
  parallel: 'Data race',
  typed: 'Interface values',
  phantom: 'Interface values',
  tree: 'Recursion',
  retain: 'Memory and collection',
  collect: 'Memory and collection',
}
// Reuse the two tested outcomes for each later experiment.
const { program } = require('../catalog/foundations')
for (const [id, example] of Object.entries(require('../catalog/examples'))) {
  if (defaults[id]) continue
  const [title, reason, , , output, , , , edit] = example
  defaults[id] = title
  scenes[title] = [
    'Predict the output\n' + program(id).split('\n').slice(1).join('\n').trim(),
    'Original output\n' + output,
    'Change one fragment\n− ' +
      edit.before +
      '\n+ ' +
      (edit.after || '(remove it)'),
    'Compare output\nBefore → ' + output + '\nAfter  → ' + edit.changed,
    'Why it changes\n' + reason,
  ]
}
const topics = Object.keys(scenes)
function preferred(id) {
  return topics.indexOf(defaults[id])
}
module.exports = { scenes, topics, preferred }
