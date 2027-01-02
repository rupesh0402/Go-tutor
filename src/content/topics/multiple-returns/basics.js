module.exports = {
  ...{
    id: 'results',
    title: 'Return two results',
    rule: 'Return values in the order declared. Keep totals outside the loop and return after all items, even if the slice is empty.',
  },
  tips: [
    'Follow the first return value into the first variable and the second into the second variable.',
    'An underscore discards a value. The position of the underscore tells you which result to ignore.',
    'Read this smaller helper in two passes. First cross out blanks, then count the remaining first words.',
    'Separate the number of distinct keys from how many times one key appeared.',
    'Even when every line is blank the function must return a map and a number.',
  ],
  teach(add, variant, vars) {
    const { n, lines, line, key, empty } = vars
    const pair = 'func pair(n int) (int, int) { return n, n+1 }'
    add(
      'a, b := pair(' + n + ')\nfmt.Print(a, b)',
      n + ' ' + (n + 1),
      'The first returned value goes into a and the second goes into b.',
      'Print(a, b)',
      'Print(b, a)',
      'Print(a)',
      pair,
    )
    add(
      '_, b := pair(' + n + ')\nfmt.Print(b)',
      n + 1,
      'The blank identifier discards the first result.',
      '_, b',
      'b, _',
      'b, c',
      pair,
    )
    const helper =
      'func read(lines []string) (map[string]int, int) {\n counts := make(map[string]int)\n bad := 0\n for _, line := range lines {\n  f := strings.Fields(line)\n  if len(f) == 0 { bad++; continue }\n  counts[strings.ToUpper(f[0])]++\n }\n return counts, bad\n}'
    add(
      'm, bad := read(' + lines + ')\nfmt.Print(m[' + key + '], bad)',
      '1 2',
      'This helper rejects only blanks. The middle line adds one count and the other two add two rejections.',
      'm[' + key + ']',
      'len(' + key + ')',
      'bad',
      helper,
    )
    add(
      'm, bad := read([]string{' +
        line +
        ', ' +
        key +
        ', ""})\nfmt.Print(len(m), bad)',
      '1 1',
      'Two spellings become one distinct key. The empty line is rejected.',
      'len(m)',
      'm[' + key + ']',
      '0',
      helper,
    )
    add(
      'm, rejected := read([]string{' +
        empty +
        '})\nfmt.Print(m[' +
        key +
        '], rejected)',
      '0 1',
      'The only line is blank. An unseen level reads as zero and the rejected count is one.',
      'rejected',
      'rejected+1',
      'rejected-1',
      helper,
    )
  },
}
