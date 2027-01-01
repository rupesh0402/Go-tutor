// Each starter is deliberately incomplete but runs. The caller makes each case visible.
const { examples } = require('./foundations')
const bank = require('./exam')
const starters = {
  hello: [
    'Put your greeting between double quotes. Check the comma, space and exclamation mark.',
    'fmt.Println("Hi")',
    '',
    'Hello, Go!',
  ],
  add: [
    'Follow the first call. Put 4 in a and 3 in b. What single expression should replace 0?',
    'return 0',
    'fmt.Println(add(4, 3))\nfmt.Println(add(-5, 2))',
    '7\n-3',
  ],
  bill: [
    'First calculate the cost of the items. Name the fixed fee separately. Does a zero quantity still incur the fee?',
    'return 0',
    'fmt.Println(bill(4, 3))\nfmt.Println(bill(8, 0))',
    '15\n3',
  ],
  mean: [
    'Do 3 and 4 give you a whole number? Decide which expression must have a floating-point type before division.',
    'return 0',
    'fmt.Println(mean(3, 4))\nfmt.Println(mean(-5, 2))',
    '3.5\n-1.5',
  ],
  even: [
    'Find the remainder after dividing by two. Which remainder is shared by zero and negative even numbers?',
    'return false',
    'fmt.Println(even(0))\nfmt.Println(even(-4))\nfmt.Println(even(3))',
    'true\ntrue\nfalse',
  ],
  clamp: [
    'Sketch three regions on a number line. Handle a value below zero, one above 100 and one already inside.',
    'return n',
    'fmt.Println(clamp(-1))\nfmt.Println(clamp(45))\nfmt.Println(clamp(101))',
    '0\n45\n100',
  ],
  label: [
    'List the two known codes. Add a switch case for each and decide what every other code should return.',
    'return "other"',
    'fmt.Println(label(404))\nfmt.Println(label(200))\nfmt.Println(label(500))',
    'missing\nok\nother',
  ],
  sum: [
    'Trace 1 + 2 + 3 on paper. Begin with zero and add one number per iteration. What happens when the loop never starts?',
    'total := 0\nreturn total',
    'fmt.Println(sum(3))\nfmt.Println(sum(1))\nfmt.Println(sum(-2))',
    '6\n1\n0',
  ],
  positive: [
    'Circle every value greater than zero. Count those circles without adding the values themselves.',
    'count := 0\nreturn count',
    'fmt.Println(positive([]int{0, 9, -1, 4}))\nfmt.Println(positive([]int{}))',
    '2\n0',
  ],
  filter: [
    'Read the values in order. When a value belongs in the result, save the slice returned by append.',
    'var out []int\nreturn out',
    'a := []int{1, 4, -2, 7, 0}\nfmt.Println(filter(a))\nfmt.Println(a)',
    '[4 -2 0]\n[1 4 -2 7 0]',
  ],
  clone: [
    'Predict both lines after changing the copy. If the original changes too, decide where to allocate new storage.',
    'return src',
    'a := []int{3, 5}\nb := clone(a)\nb[0] = 9\nfmt.Println(a)\nfmt.Println(b)',
    '[3 5]\n[9 5]',
  ],
  letters: [
    'Compare the two inputs. Both have two code points. Count runes instead of measuring storage in bytes.',
    'return len(s)',
    'fmt.Println(letters("Go"))\nfmt.Println(letters("é界"))\nfmt.Println(letters(""))',
    '2\n2\n0',
  ],
  count: [
    'Draw a row for each word. On each visit increase just that word’s total. Inspect the missing word as well.',
    'm := map[string]int{}\nreturn m',
    'm := counts([]string{"go", "up", "go"})\nfmt.Println(m["go"], m["up"], m["new"])',
    '2 1 0',
  ],
  find: [
    'Both lookups return a number. What extra fact distinguishes a real score of zero from no score?',
    'return m[key], false',
    'm := map[string]int{"Ada": 0}\nfmt.Println(find(m, "Ada"))\nfmt.Println(find(m, "Sam"))',
    '0 true\n0 false',
  ],
  bump: [
    'Decide when a pointer is safe to follow. Update the value in that location, then test a missing pointer.',
    'return',
    'x := 6\nbump(&x)\nfmt.Println(x)\nbump(nil)\nfmt.Println(x)',
    '7\n7',
  ],
  area: [
    'Give the rectangle two integer fields. Define Area on a Rect receiver, then call the method from the function.',
    'return 0',
    'fmt.Println(area(4, 3))\nfmt.Println(area(0, 7))',
    '12\n0',
  ],
  cli: [
    'Check the argument count before reading the first value. Reject an empty name. Return a greeting only for a valid input.',
    'return "", nil',
    'g, err := cli([]string{"Ada"})\nfmt.Println(g, err == nil)\n_, err = cli([]string{})\nfmt.Println(err != nil)\n_, err = cli([]string{""})\nfmt.Println(err != nil)',
    'Hello, Ada! true\ntrue\ntrue',
  ],
  receive: [
    'The caller closes the channel after sending every value. Keep reading through the zero until the channel is drained.',
    'total := 0\nreturn total',
    'ch := make(chan int, 3)\nch <- 2\nch <- 0\nch <- 5\nclose(ch)\nfmt.Println(receive(ch))',
    '7',
  ],
}
const indent = (s) =>
  s
    .split('\n')
    .map((line) => '    ' + line)
    .join('\n')
function exercise(l) {
  const entry = starters[l.id]
  if (!entry) return
  const [plan, body, calls, output] = entry
  const header = 'package main\n\nimport "fmt"\n\n'
  const signature = l.signature || 'func main()'
  const main = calls ? '\n\nfunc main() {\n' + indent(calls) + '\n}' : ''
  const start =
    header +
    signature +
    ' {\n    // TODO: ' +
    plan +
    '\n' +
    indent(body) +
    '\n}' +
    main +
    '\n'
  // The offline starter interpreter only bundles a subset of the standard library.
  const portable = {
    clone:
      'package main\n\nfunc clone(src []int) []int {\n\treturn append([]int{}, src...)\n}\n',
    letters:
      'package main\n\nfunc letters(s string) int {\n\treturn len([]rune(s))\n}\n',
  }
  const reference = portable[l.id] || require('./coaching').answer({ id: l.id })
  const solved =
    l.id === 'hello'
      ? reference
      : header +
        reference
          .slice('package main'.length)
          .replace('import "errors"', '')
          .replace('errors.New(', 'fmt.Errorf(')
          .trim() +
        main +
        '\n'
  return { start, solved, output }
}
function guide(l) {
  const [plan] = starters[l.id] || []
  const item = bank[l.id]
  return {
    plan: plan || l.hints[0],
    syntax: examples[l.id][1],
    next: l.hints[1],
    edge: item.edge,
    explain: item.result + ' · ' + item.rubric,
  }
}
// Shared verbatim with the offline runner. This checks illustrative outputs only.
function feedback(actual, expected) {
  const got = actual.trim().split('\n'),
    want = expected.trim().split('\n')
  for (let i = 0; i < Math.max(got.length, want.length); i++) {
    if (got[i] !== want[i])
      return (
        'Check line ' +
        (i + 1) +
        ' of the output. Expected ' +
        (want[i] ?? 'no more output') +
        ', got ' +
        (got[i] ?? 'no output') +
        '. Trace the corresponding call in main.'
      )
  }
  return 'Sample outputs match. Change an input and predict the result, then write your own solution in the lesson.'
}
module.exports = {
  guide,
  exercise,
  feedback,
  available: (id) => Object.hasOwn(starters, id),
}
