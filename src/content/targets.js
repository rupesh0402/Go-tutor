// Calls and their printed results are checked against the course solutions.
module.exports = {
  hello: [
    [
      'main()',
      'Hello, Go!',
      'Print this greeting once, followed by a newline.',
    ],
  ],
  add: [['add(7, -2)', '5', 'The second number can be negative.']],
  bill: [
    ['bill(4, 3)', '15', 'Three items cost 12. Add the fixed fee of 3 once.'],
  ],
  mean: [
    [
      'mean(2, 5)',
      '3.5',
      'The sum is 7. Keep the half when you divide by two.',
    ],
  ],
  even: [
    [
      'even(-4)',
      'true',
      'A negative multiple of two still has remainder zero.',
    ],
  ],
  clamp: [
    ['clamp(108)', '100', '108 exceeds the upper bound.'],
    ['clamp(42)', '42', 'Values in range stay the same.'],
  ],
  label: [
    ['label(404)', 'missing', 'Return the label as a string.'],
    ['label(401)', 'other', 'Use the fallback for an unlisted code.'],
  ],
  sum: [['sum(4)', '10', 'Add 1 + 2 + 3 + 4.']],
  positive: [
    [
      'positive([]int{-1, 0, 3, 5})',
      '2',
      'Only 3 and 5 are greater than zero.',
    ],
  ],
  filter: [
    [
      'filter([]int{3, 4, 0, -2})',
      '[4 0 -2]',
      'Keep the even numbers in their original order.',
    ],
  ],
  clone: [
    [
      'clone([]int{4, 8})',
      '[4 8]',
      'Changing the copy must leave the original alone.',
    ],
  ],
  letters: [['letters("Go界")', '3', 'G, o and 界 each count once.']],
  count: [
    [
      'counts([]string{"tea", "lime", "tea"})',
      'map[lime:1 tea:2]',
      'Each word is a key. Its value is the number of occurrences.',
    ],
  ],
  find: [
    [
      'find(map[string]int{"tea": 0}, "tea")',
      '0 true',
      'The key exists even though its value is zero.',
    ],
    [
      'find(map[string]int{}, "tea")',
      '0 false',
      'An absent key also gives zero. Check the second result.',
    ],
  ],
  bump: [
    [
      'n := 4\nbump(&n)\nfmt.Println(n)',
      '5',
      'Change n through its address.',
      true,
    ],
  ],
  area: [
    [
      'area(3, 5)',
      '15',
      'A rectangle with width 3 and height 5 covers 15 square units.',
    ],
  ],
  cli: [
    [
      'cli([]string{"Jo"})',
      'Hello, Jo! <nil>',
      'Return the greeting and a nil error.',
    ],
  ],
  receive: [
    [
      'ch := make(chan int, 2)\nch <- 4\nch <- 7\nclose(ch)\nfmt.Println(receive(ch))',
      '11',
      'Read both values, then stop when the closed channel is empty.',
      true,
    ],
  ],
  invoice: [
    [
      'invoice([]int{10, 15, -1}, 10)',
      '2 22.5',
      'Two valid prices total 25. Take off 10 percent.',
    ],
  ],
  audit: require('./audit-help').examples,
}
