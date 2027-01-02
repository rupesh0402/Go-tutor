// Each pattern has two guided inputs and a third held back for the mixed test.
// A code question replaces exactly one expression. All complete programs run in tests.
const sets = [
  [
    'values',
    'Variables and counters',
    'Use := to create a variable. A later assignment changes the value stored under that name.',
  ],
  [
    'numbers',
    'Arithmetic',
    'Work out multiplication and division before addition. Dividing two integers drops the fraction.',
  ],
  [
    'conditions',
    'Conditions',
    'A comparison gives true or false. An if block runs only when its condition is true.',
  ],
  [
    'loops',
    'Loops and slices',
    'A slice holds a list of values. In for _, v := range xs, v takes each value in order.',
  ],
  [
    'fields',
    'Split a line',
    'strings.Fields returns a slice of words. It skips spaces, tabs and newlines, including repeated ones.',
  ],
  [
    'guard',
    'Check before indexing',
    'The first word is at index 0. Check that a word exists before reading it.',
  ],
  [
    'case',
    'Normalize text',
    'strings.ToUpper returns a new string. Use the result to compare different spellings.',
  ],
  [
    'switch',
    'Choose a branch',
    'A switch compares one value to each case. Only the matching branch runs. default handles everything else.',
  ],
  [
    'maps',
    'Count by key',
    'A map pairs a key with a value. A missing int key reads as zero. Use make before writing to a new map.',
  ],
  [
    'results',
    'Return two results',
    'Return values in the order declared. Keep totals outside the loop and return after all items, even if the slice is empty.',
  ],
].map(([id, title, rule]) => ({ id, title, rule }))

const quote = JSON.stringify
function build(variant) {
  const n = [3, 6, 9][variant],
    word = ['info', 'wArn', 'Error'][variant],
    upper = word.toUpperCase()
  const line = quote(
    ['  info   saved', '\twArn disk full ', 'Error   bad file name'][variant],
  )
  const empty = quote(['   ', '\t', ' \n '][variant])
  const cards = []
  function add(code, output, why, part, alt1, alt2, helper = '') {
    const set = sets[Math.floor(cards.length / 5)]
    const key = set.id + '-' + (cards.length % 5) + '-' + variant
    const fill = (cards.length + variant) % 2 === 1
    const answer = fill ? part : String(output)
    const choices = fill ? [part, alt1, alt2] : undefined
    if (choices) {
      const shift = (cards.length * 2 + variant) % 3
      choices.push(...choices.splice(0, shift))
    }
    cards.push({
      key,
      tip: require('./basics-tips')[set.id][cards.length % 5],
      set: set.id,
      code,
      output: String(output),
      why,
      helper,
      answer,
      choices,
      question: fill
        ? code.slice(0, code.lastIndexOf(part)) +
          '___' +
          code.slice(code.lastIndexOf(part) + part.length)
        : code,
    })
  }
  const nums = '[]int{' + n + ', 0, -1}'
  add(
    'x := ' + n + '\nfmt.Print(x)',
    n,
    'The declaration stores the number on the right in x.',
    'x :=',
    'x ==',
    'x =',
  )
  add(
    'x := ' + n + '\nx++\nfmt.Print(x)',
    n + 1,
    '++ adds exactly one to the current value.',
    'x++',
    'x--',
    'x += 2',
  )
  add(
    'x := ' + n + '\nx += 2\nfmt.Print(x)',
    n + 2,
    'Adding two updates x. It does not replace x with two.',
    'x += 2',
    'x = 2',
    'x -= 2',
  )
  add(
    'x := ' + n + '\ny := x\nx++\nfmt.Print(y)',
    n,
    'Copying an integer gives y its own value. Changing x leaves y alone.',
    'Print(y)',
    'Print(x)',
    'Print(y+1)',
  )
  add(
    'var hits int\nhits += ' + n + '\nfmt.Print(hits)',
    n,
    'An int declared without a value starts at zero.',
    'var hits int',
    'hits := 1',
    'hits := -1',
  )
  add(
    'fmt.Print(' + n + ' + 2 * 3)',
    n + 6,
    'Multiply 2 by 3 first. Then add the starting value.',
    '2 * 3',
    '2 + 3',
    '2 - 3',
  )
  add(
    'fmt.Print((' + n + ' + 2) * 3)',
    (n + 2) * 3,
    'Parentheses make the addition happen first.',
    ' * 3',
    ' + 3',
    ' - 3',
  )
  const odd = n * 2 + 1
  add(
    'fmt.Print(' + odd + ' / 2)',
    n,
    'Both values are integers. The quotient drops the half.',
    ' / 2',
    ' % 2',
    ' * 2',
  )
  add(
    'fmt.Print(' + odd + ' % 2)',
    1,
    'The remainder after pairing off an odd number is one.',
    ' % 2',
    ' / 2',
    ' + 2',
  )
  add(
    'fmt.Print(float64(' + odd + ') / 2)',
    n + 0.5,
    'Convert before division to keep the half.',
    'float64(' + odd + ')',
    String(odd),
    'float64(2)',
  )
  add(
    'n := ' + n + '\nfmt.Print(n >= ' + n + ')',
    true,
    'The boundary counts because >= includes equality.',
    '>=',
    '>',
    '!=',
  )
  add(
    'n := ' + n + '\nfmt.Print(n % 2 == 0)',
    n % 2 === 0,
    'Remainder zero means even.',
    '== 0',
    '!= 0',
    '== 1',
  )
  add(
    'x := ' + n + '\nif x > 2 { x += 4 }\nfmt.Print(x)',
    n + 4,
    'The number exceeds two, so the update runs once.',
    'x > 2',
    'x < 2',
    'x == 2',
  )
  add(
    'x := ' + n + '\nif x < 0 { x = 0 } else { x++ }\nfmt.Print(x)',
    n + 1,
    'The input is positive, so only the else block runs.',
    'x++',
    'x--',
    'x = 0',
  )
  add(
    'x := ' + n + '\nfmt.Print(x > 0 && x < 10)',
    true,
    'Both comparisons must hold for &&.',
    'x < 10',
    'x < 0',
    'x == 10',
  )
  add(
    'xs := ' + nums + '\nfmt.Print(len(xs))',
    3,
    'Count the elements, including zero.',
    'len(xs)',
    'xs[1]',
    'xs[2]',
  )
  add(
    'xs := ' + nums + '\nfmt.Print(xs[0])',
    n,
    'Index zero reads the first value.',
    'xs[0]',
    'xs[1]',
    'xs[2]',
  )
  add(
    'sum := 0\nfor _, v := range ' + nums + ' { sum += v }\nfmt.Print(sum)',
    n - 1,
    'Add the first number, zero and negative one.',
    'sum += v',
    'sum -= v',
    'sum = v',
  )
  add(
    'hits := 0\nfor _, v := range ' +
      nums +
      ' { if v > 0 { hits++ } }\nfmt.Print(hits)',
    1,
    'Only one entry is strictly positive.',
    'v > 0',
    'v >= 0',
    'v < -1',
  )
  add(
    'total := 0\nfor i := 0; i < ' + n + '; i++ { total++ }\nfmt.Print(total)',
    n,
    'The first index is zero. The loop stops before the upper bound.',
    'i < ' + n,
    'i <= ' + n,
    'i > ' + n,
  )
  const fields = 'f := strings.Fields(' + line + ')\n'
  const blank = 'f := strings.Fields(' + empty + ')\n'
  add(
    fields + 'fmt.Print(len(f))',
    variant + 2,
    'A run of whitespace separates two words without creating empty entries.',
    'len(f)',
    'len(f)+1',
    'len(f)-1',
  )
  add(
    blank + 'fmt.Print(len(f))',
    0,
    'Whitespace alone has no words.',
    'len(f)',
    'len(f)+1',
    'len(f)+2',
  )
  add(
    fields + 'fmt.Print(f[0])',
    word,
    'Fields skips leading whitespace and preserves letter case.',
    'f[0]',
    'f[1]',
    'len(f)',
  )
  add(
    fields + 'fmt.Print(f[1])',
    ['saved', 'disk', 'bad'][variant],
    'Index one is the second word.',
    'f[1]',
    'f[0]',
    'len(f)',
  )
  add(
    fields + 'fmt.Print(f[len(f)-1])',
    ['saved', 'full', 'name'][variant],
    'Subtract one from the length to get the final valid index.',
    'len(f)-1',
    '0',
    'len(f)',
  )
  add(
    blank + 'fmt.Print(len(f) == 0)',
    true,
    'An empty slice has no safe first index.',
    '== 0',
    '> 0',
    '!= 0',
  )
  add(
    fields + 'if len(f) > 0 { fmt.Print(f[0]) } else { fmt.Print("skip") }',
    word,
    'Read the first word only when there is one.',
    '> 0',
    '== 0',
    '< 0',
  )
  add(
    blank + 'bad := ' + n + '\nif len(f) == 0 { bad++ }\nfmt.Print(bad)',
    n + 1,
    'Each blank line adds one rejection.',
    'bad++',
    'bad--',
    'bad = 1',
  )
  const lines = '[]string{' + empty + ', ' + line + ', ""}'
  add(
    'bad := 0\nfor _, s := range ' +
      lines +
      ' {\n f := strings.Fields(s)\n if len(f) == 0 { bad++ }\n}\nfmt.Print(bad)',
    2,
    'Both whitespace and the empty string give an empty slice.',
    '== 0',
    '> 0',
    '> 6',
  )
  add(
    'for _, s := range ' +
      lines +
      ' {\n f := strings.Fields(s)\n if len(f) == 0 { continue }\n fmt.Print(f[0])\n}',
    word,
    'continue skips the rest of this iteration. Only the middle line has a word.',
    'continue',
    'break',
    'return',
  )
  const val = 's := ' + quote(word) + '\n'
  add(
    val + 'fmt.Print(strings.ToUpper(s))',
    upper,
    'ToUpper changes every lowercase letter in the result.',
    'strings.ToUpper(s)',
    's',
    'len(s)',
  )
  add(
    val + 'strings.ToUpper(s)\nfmt.Print(s)',
    word,
    'Ignoring the returned string leaves the original unchanged.',
    'Print(s)',
    'Print(strings.ToUpper(s))',
    'Print(len(s))',
  )
  add(
    fields + 'fmt.Print(strings.ToUpper(f[0]))',
    upper,
    'Pick the first word, then uppercase just that word.',
    'f[0]',
    'f[1]',
    '"other"',
  )
  add(
    val + 'fmt.Print(strings.ToUpper(s + "!"))',
    upper + '!',
    'Punctuation survives conversion. This is a different key.',
    's + "!"',
    's',
    '"!"',
  )
  add(
    val + 'fmt.Print(strings.ToUpper(s) == ' + quote(upper) + ')',
    true,
    'Normalize before comparing with an uppercase label.',
    'strings.ToUpper(s)',
    's',
    's + "!"',
  )
  const key = quote(upper)
  add(
    'switch ' +
      key +
      ' {\ncase ' +
      key +
      ': fmt.Print(1)\ndefault: fmt.Print(0)\n}',
    1,
    'The case matches exactly. The default is skipped.',
    'Print(1)',
    'Print(2)',
    'Print(0)',
  )
  add(
    val +
      'switch s {\ncase ' +
      key +
      ': fmt.Print("yes")\ndefault: fmt.Print("no")\n}',
    'no',
    'String comparisons distinguish uppercase and lowercase letters.',
    'switch s',
    'switch strings.ToUpper(s)',
    'switch ' + key,
  )
  const branch =
    ' {\ncase "INFO", "WARN", "ERROR": fmt.Print("keep")\ndefault: fmt.Print("reject")\n}'
  add(
    val + 'switch strings.ToUpper(s)' + branch,
    'keep',
    'Comma-separated alternatives share one branch.',
    'strings.ToUpper(s)',
    's',
    '"TRACE"',
  )
  add(
    'switch ' + quote(upper + '!') + branch,
    'reject',
    'The extra punctuation prevents an exact match.',
    '"reject"',
    '"keep"',
    '"skip"',
  )
  add(
    'bad := ' +
      n +
      '\nswitch "TRACE" {\ncase ' +
      key +
      ': bad = 0\ndefault: bad++\n}\nfmt.Print(bad)',
    n + 1,
    'Unknown levels go through default exactly once.',
    'bad++',
    'bad--',
    'bad = 0',
  )
  const map = 'm := make(map[string]int)\nlevel := ' + key + '\n'
  add(
    map + 'fmt.Print(m[level])',
    0,
    'A missing int value reads as zero. This lookup does not add a key.',
    'm[level]',
    'm[level]+1',
    'len(level)',
  )
  add(
    map + 'm[level]++\nfmt.Print(m[level])',
    1,
    'The first increment stores one under this key.',
    'm[level]++',
    'm[level]--',
    'm[level] = 2',
  )
  add(
    map + 'm[level] = ' + n + '\nm[level]++\nfmt.Print(m[level])',
    n + 1,
    'The new count is the old count plus one.',
    'm[level]++',
    'm[level] = 1',
    'm[level]--',
  )
  add(
    map + 'm[level]++\nm[level]++\nfmt.Print(len(m))',
    1,
    'The map has one distinct key, even after two updates.',
    'len(m)',
    'm[level]',
    'len(level)',
  )
  add(
    map + 'm[level]++\nm[' + quote(word) + ']++\nfmt.Print(len(m))',
    2,
    'Without normalization the two spellings are distinct keys.',
    'len(m)',
    'm[level]',
    'len(level)',
  )
  const pair = 'func pair(n int) (int, int) { return n, n+1 }'
  add(
    'a, b := pair(' + n + ')\nfmt.Print(a, b)',
    n + ' ' + (n + 1),
    'The first returned value goes into a and the second goes into b.',
    'Print(a, b)',
    'Print(b, a)',
    'Print(a)',
    pair,
  )
  add(
    '_, b := pair(' + n + ')\nfmt.Print(b)',
    n + 1,
    'The blank identifier discards the first result.',
    '_, b',
    'b, _',
    'b, c',
    pair,
  )
  const helper =
    'func read(lines []string) (map[string]int, int) {\n counts := make(map[string]int)\n bad := 0\n for _, line := range lines {\n  f := strings.Fields(line)\n  if len(f) == 0 { bad++; continue }\n  counts[strings.ToUpper(f[0])]++\n }\n return counts, bad\n}'
  add(
    'm, bad := read(' + lines + ')\nfmt.Print(m[' + key + '], bad)',
    '1 2',
    'This helper rejects only blanks. The middle line adds one count and the other two add two rejections.',
    'm[' + key + ']',
    'len(' + key + ')',
    'bad',
    helper,
  )
  add(
    'm, bad := read([]string{' +
      line +
      ', ' +
      key +
      ', ""})\nfmt.Print(len(m), bad)',
    '1 1',
    'Two spellings become one distinct key. The empty line is rejected.',
    'len(m)',
    'm[' + key + ']',
    '0',
    helper,
  )
  add(
    'm, rejected := read([]string{' +
      empty +
      '})\nfmt.Print(m[' +
      key +
      '], rejected)',
    '0 1',
    'The only line is blank. An unseen level reads as zero and the rejected count is one.',
    'rejected',
    'rejected+1',
    'rejected-1',
    helper,
  )
  return cards
}
const [first, second, exam] = [0, 1, 2].map(build)
const practice = sets.flatMap((s) =>
  [...first, ...second].filter((c) => c.set === s.id),
)
// Interleave the concepts so the last question of each group requires recall.
const test = Array.from({ length: 5 }, (_, i) =>
  sets.map((_, j) => exam[j * 5 + i]),
).flat()
module.exports = { sets, practice, test }
