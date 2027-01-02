module.exports = {
  ...{
    id: 'conditions',
    title: 'Conditions',
    rule: 'A comparison gives true or false. An if block runs only when its condition is true.',
  },
  tips: [
    'Read >= as greater than or equal to. Pay attention to the equality part.',
    'An even number leaves nothing over when divided by two. == compares two values and != asks whether they differ.',
    'Go runs the body between braces when the comparison is true.',
    'The else block runs only when the if condition is false.',
    'Read && as and. Both sides must be true for the whole expression to be true.',
  ],
  teach(add, variant, vars) {
    const { n } = vars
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
  },
}
