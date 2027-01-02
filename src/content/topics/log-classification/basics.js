module.exports = {
  ...{
    id: 'fields',
    title: 'Split a line',
    rule: 'strings.Fields returns a slice of words. It skips spaces, tabs and newlines, including repeated ones.',
  },
  tips: [
    'Imagine drawing a box around each word. A tab, written as \\t, also separates words.',
    'Spaces, tabs and newlines (\\n) are whitespace. A line can have characters but no words.',
    'Index zero selects the first word even when the line starts with spaces.',
    'Number the words 0, 1, 2 and so on. Look at the number inside the brackets.',
    'If there are three words their indexes are 0, 1 and 2. The length itself is out of bounds.',
  ],
  teach(add, variant, vars) {
    const { line, empty, word } = vars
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
  },
}
