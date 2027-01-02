module.exports = {
  ...{
    id: 'values',
    title: 'Variables and counters',
    rule: 'Use := to create a variable. A later assignment changes the value stored under that name.',
  },
  tips: [
    'Go reads a declaration from right to left. Give the value a name, then print that name.',
    'The two plus signs mean increase by one. Two minus signs decrease by one.',
    'With += you add to what is already there. With = you replace the old value.',
    'An integer assignment copies the number. Track x and y separately.',
    'An int is a whole number. A var declaration with no initial value gives an int zero.',
  ],
  teach(add, variant, vars) {
    const { n } = vars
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
  },
}
