module.exports = {
  ...{
    id: 'loops',
    title: 'Loops and slices',
    rule: 'A slice holds a list of values. In for _, v := range xs, v takes each value in order.',
  },
  tips: [
    'len counts how many items are present. It does not add the numbers.',
    'Indexes start at zero. The square brackets after the slice name select one item.',
    'A running total starts at zero. Update it once for every item.',
    'Use a counter to track how many items satisfy the comparison. Zero is neither positive nor negative.',
    'Read a for loop as three steps. Start once, check the condition before each turn and update after each turn.',
  ],
  teach(add, variant, vars) {
    const { nums, n } = vars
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
      'total := 0\nfor i := 0; i < ' +
        n +
        '; i++ { total++ }\nfmt.Print(total)',
      n,
      'The first index is zero. The loop stops before the upper bound.',
      'i < ' + n,
      'i <= ' + n,
      'i > ' + n,
    )
  },
}
