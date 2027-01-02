// Local decisions use submitted results only. Never retain learner code or diagnostics.
const topics = [
  [
    'syntax',
    /syntax error|expected .*found|missing import path|unexpected (?:EOF|name|token)/i,
    'Which delimiter or quote is missing near the first error?',
    'Read the first reported line and the one before it. Match each opening quote, brace and parenthesis.',
    'An import path needs quotes, as in import "fmt".',
  ],
  [
    'unused',
    /declared and not used|imported and not used/,
    'Which name did you declare without using it?',
    'Use that name or remove its declaration.',
    'Use _, err := f() when only the second result matters.',
  ],
  [
    'undefined',
    /undefined:|undeclared name/,
    'Where was that name declared?',
    'Check spelling, capitalization, imports and scope.',
    'A variable declared inside an if block is only visible inside it.',
  ],
  [
    'return',
    /missing return|not enough return values/,
    'Does every path return the declared results?',
    'Trace what happens when your condition is false.',
    'func positive(n int) bool { return n > 0 } returns on every path.',
  ],
  [
    'types',
    /cannot use|mismatched types|invalid operation/,
    'Which two types does the compiler mention?',
    'Compare the expected type with the value you supplied.',
    'float64(n) converts an integer before arithmetic.',
  ],
  [
    'bounds',
    /index out of range|slice bounds out of range/,
    'What is the length at the failing index?',
    'Check empty input and the last valid position.',
    'For a nonempty slice s, the last element is s[len(s)-1].',
  ],
  [
    'nil',
    /nil pointer|assignment to entry in nil map/,
    'Which value is nil at the failing line?',
    'Check initialization before dereferencing a pointer or writing to a map.',
    'm := make(map[string]int) creates a writable map.',
  ],
  [
    'alias',
    /still shares storage/,
    'If the caller changes the returned slice, which original value changes?',
    'Reslicing preserves the backing array. Allocate separate storage before copying.',
    'dst := append([]byte(nil), src...) copies bytes into independent storage.',
  ],
  [
    'blocked',
    /deadlock|test timed out/,
    'Which operation is still waiting?',
    'Trace each send, receive and wait to the code that releases it.',
    'A range over a channel finishes only after the channel is closed and drained.',
  ],
]
function diagnose(message, l) {
  if (
    /spawn .*ENOENT|permission denied|Time limit exceeded|no space left/i.test(
      message,
    )
  )
    return
  if (
    l?.fn === 'audit' &&
    /missing return|not enough return values/.test(message)
  )
    return {
      kind: 'return',
      steps: require('../../content/topics/log-classification/audit').steps,
    }
  for (const [kind, pattern, ...steps] of topics)
    if (pattern.test(message)) return { kind, steps }
  if (/panic:/.test(message))
    return {
      kind: 'panic',
      steps: [
        'Which line in your code appears first in the stack?',
        l.concept,
        l.example,
      ],
    }
  if (
    /--- FAIL:|Expected Hello|Your test missed|Define and run TestAllowed/.test(
      message,
    )
  )
    return { kind: 'behavior', steps: [l.hints[0], l.hints[1], l.example] }
  return {
    kind: 'compile',
    steps: [
      'Which line does the first compiler error point to?',
      l.concept,
      l.example,
    ],
  }
}
function miss(run, row, l, message) {
  const diagnosis = diagnose(message, l)
  if (!diagnosis)
    return 'Check the toolchain and runtime limits. This result does not affect your review queue.'
  const { kind, steps } = diagnosis
  run.failures = (run.failures || 0) + 1
  const counts = (run.misses ||= {})
  const totals = (row.mistakes ||= {})
  totals[kind] = (totals[kind] || 0) + 1
  counts[kind] = (counts[kind] || 0) + 1
  if (counts[kind] >= 2 && !run.review && run.mode === 'Guided')
    run.needsReview = true
  return steps[Math.min(counts[kind] - 1, 2)]
}
const variants = {
  add: [
    'func difference(a,b int) int',
    'Subtract b from a.',
    'if difference(3,7)!=-4||difference(-1,-2)!=1{t.Fatal("Check subtraction order")}',
  ],
  mean: [
    'func half(n int) float64',
    'Divide n by two without losing fractions.',
    'if half(5)!=2.5||half(-3)!=-1.5||half(0)!=0{t.Fatal("Preserve the fractional part")}',
  ],
  even: [
    'func odd(n int) bool',
    'Report whether an integer is odd.',
    'if !odd(-3)||!odd(7)||odd(0)||odd(4){t.Fatal("Check signed odd numbers")}',
  ],
  clone: [
    'func reversed(src []int) []int',
    'Return a reversed copy. Preserve the input and keep storage independent.',
    'a:=[]int{1,2,3}; b:=reversed(a);if !slices.Equal(a,[]int{1,2,3})||!slices.Equal(b,[]int{3,2,1})||len(reversed(nil))!=0{t.Fatal("Check ordering and input")}; b[0]=9;if a[2]!=3{t.Fatal("The copy still shares storage")}',
  ],
  count: [
    'func repeats(words []string) int',
    'Count distinct words occurring at least twice.',
    'if repeats([]string{"a","b","a","c","b","a"})!=2||repeats(nil)!=0{t.Fatal("Count each repeated word once")}',
  ],
  bump: [
    'func reset(p *int)',
    'Set the pointed-to integer to zero. Ignore nil.',
    'x:=8;reset(&x);reset(nil);if x!=0{t.Fatal("Reset the original value")}',
  ],
}
function review(l, version = 2) {
  const other = version === 2 && require('../catalog/transfer').contract(l.id)
  if (other) {
    const { signature, goal, test, fn } = other
    return {
      ...l,
      signature,
      goal,
      test,
      fn,
      review: true,
      name: 'Review · ' + l.title,
      task: signature + ' · ' + goal,
    }
  }
  const [signature, goal, test] = variants[l.id] || [
    l.signature,
    l.experiment?.repair || l.goal,
    l.test,
  ]
  return {
    ...l,
    review: true,
    name: 'Review · ' + l.title,
    signature,
    goal,
    test,
    task: [signature, goal].filter(Boolean).join(' · '),
  }
}
const predictions = {
  clone: [
    'a := []int{1}; b := a[:]; b[0] = 9. What is a[0]?',
    '9',
    '1',
    'Both slices share the same backing array.',
  ],
  mean: [
    'What is float64(3 / 2)?',
    '1',
    '1.5',
    'Integer division already discarded the fraction before conversion.',
  ],
  add: [
    'What does twice(3) return if its body is return n * 2?',
    '6',
    '3',
    'The returned expression multiplies the argument by two.',
  ],
  count: [
    'What does a missing key in map[string]int yield?',
    '0',
    'nil',
    'An absent key returns the zero value of the map value type.',
  ],
  typed: [
    'Does an error holding a typed nil pointer compare equal to nil?',
    'No',
    'Yes',
    'The interface still has a dynamic type.',
  ],
  even: [
    'Is -4 % 2 == 0 true?',
    'Yes',
    'No',
    'A negative multiple of two also has remainder zero.',
  ],
}
function question(l) {
  return (
    predictions[l.id] || [
      'Explain one edge case for ' + l.title + ' and how your code handles it.',
    ]
  )
}
function passed(history, lessons) {
  return lessons.filter((l) => history[l.id]?.passes).length
}
function schedule(history, lessons, run) {
  const row = history[run.id]
  if (run.review) {
    delete row.reviewDue
    row.reviews = (row.reviews || 0) + 1
  } else if (run.needsReview) row.reviewDue = passed(history, lessons) + 1
  else if (run.mode === 'Challenge') delete row.reviewDue
}
function due(history, lessons) {
  const count = passed(history, lessons)
  const pending = lessons.filter((l) => history[l.id]?.reviewDue != null)
  return pending
    .sort((a, b) => history[a.id].reviewDue - history[b.id].reviewDue)
    .find((l) => history[l.id].reviewDue <= count || count === lessons.length)
}
module.exports = { diagnose, miss, review, question, schedule, due }
