module.exports = {
  ...{
    id: 'guard',
    title: 'Check before indexing',
    rule: 'The first word is at index 0. Check that a word exists before reading it.',
  },
  tips: [
    'Calling len is safe on an empty slice. Reading its first element would cause a panic.',
    'Check for at least one word before using index zero.',
    'The counter may already include earlier lines. Keep those rejections.',
    'Test the number of words on each line. An empty string and a run of spaces both have zero words.',
    'continue moves to the next line in the loop. break stops the loop. return leaves the function.',
  ],
  teach(add, variant, vars) {
    const { blank, empty, fields, word, n, line } = vars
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
  },
}
