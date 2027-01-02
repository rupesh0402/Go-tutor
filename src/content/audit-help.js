const steps = [
  'What should audit return if there are no lines and the loop never runs?',
  'Keep the map and the rejected count outside the loop. Return both after the loop, before the final brace.',
  'If your variables are counts and bad, finish with return counts, bad. Use your own variable names.',
]
const diagnostic = [
  /missing return|not enough return values/,
  'Return both results',
  'The signature ends in (map[string]int, int). Go expects the counts map first and the number of rejected lines second, even for an empty input.',
  steps[1],
  steps[2],
]
module.exports = { steps, diagnostic }

// Share the example calls, expected results and grader cases.
const cases = [
  [
    [' info hello', 'WARN', 'Info again', '', 'trace x'],
    { INFO: 2, WARN: 1 },
    2,
    'Read the first word only. Both spellings of info count together. WARN counts once. Reject the empty line and trace. Leave ERROR out because it never appeared.',
  ],
  [
    ['  ', 'error INFO', 'warn!'],
    { ERROR: 1 },
    2,
    'Spaces give no words. Only error counts on the second line. The punctuation in warn! makes it unknown.',
  ],
  [
    null,
    {},
    0,
    'No lines means no counts and no rejections. You still return two results.',
  ],
  [
    [' Info hi', 'WARN', 'error x', 'info', '', 'trace y'],
    { INFO: 2, WARN: 1, ERROR: 1 },
    2,
  ],
  [['\twArN\tX', 'info:', 'ERROR'], { ERROR: 1, WARN: 1 }, 1],
].map(([lines, counts, bad, why]) => {
  const input = lines
    ? '[]string{' + lines.map((x) => JSON.stringify(x)).join(', ') + '}'
    : 'nil'
  const entries = Object.entries(counts).sort()
  const literal =
    'map[string]int{' +
    entries.map(([k, v]) => JSON.stringify(k) + ':' + v).join(',') +
    '}'
  const output =
    'map[' + entries.map((pair) => pair.join(':')).join(' ') + '] ' + bad
  return { input, literal, output, bad, why }
})
module.exports.examples = cases
  .filter((c) => c.why)
  .map((c) => ['audit(' + c.input + ')', c.output, c.why])
module.exports.test = `for _,c:=range []struct{in []string;want map[string]int;bad int}{
 ${cases.map((c) => '{' + c.input + ',' + c.literal + ',' + c.bad + '},').join('\n')}
}{
 m,n:=audit(c.in)
 if !maps.Equal(m,c.want)||n!=c.bad{t.Fatalf("lines %q: got %v, rejected %d; want %v, rejected %d",c.in,m,n,c.want,c.bad)}
}`
