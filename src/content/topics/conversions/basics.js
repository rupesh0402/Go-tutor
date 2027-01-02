module.exports = {
  ...{
    id: 'numbers',
    title: 'Arithmetic',
    rule: 'Work out multiplication and division before addition. Dividing two integers drops the fraction.',
  },
  tips: [
    'The star means multiply. Do that part first.',
    'Parentheses tell Go which calculation to do first.',
    'A slash divides. Count how many complete pairs fit in the number.',
    'The percent sign gives the remainder. How many items are left after making pairs?',
    'float64 converts a number to a type that can hold fractions. Convert before dividing.',
  ],
  teach(add, variant, vars) {
    const { n } = vars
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
  },
}
