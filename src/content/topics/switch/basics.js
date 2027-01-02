module.exports = {
  ...{
    id: 'switch',
    title: 'Choose a branch',
    rule: 'A switch compares one value to each case. Only the matching branch runs. default handles everything else.',
  },
  tips: [
    'Look for the case equal to the value after switch. Go stops after the chosen branch.',
    'A lowercase letter and its uppercase version are different in a direct comparison.',
    'Several accepted labels can share one case. Compare the normalized word.',
    'The whole word must match a listed case. Otherwise follow default.',
    'Count an unknown word as one rejection. Keep earlier rejections.',
  ],
  teach(add, variant, vars) {
    const { quote, upper, n, val } = vars
    const key = quote(upper)
    add(
      'switch ' +
        key +
        ' {\ncase ' +
        key +
        ': fmt.Print(1)\ndefault: fmt.Print(0)\n}',
      1,
      'The case matches exactly. The default is skipped.',
      'Print(1)',
      'Print(2)',
      'Print(0)',
    )
    add(
      val +
        'switch s {\ncase ' +
        key +
        ': fmt.Print("yes")\ndefault: fmt.Print("no")\n}',
      'no',
      'String comparisons distinguish uppercase and lowercase letters.',
      'switch s',
      'switch strings.ToUpper(s)',
      'switch ' + key,
    )
    const branch =
      ' {\ncase "INFO", "WARN", "ERROR": fmt.Print("keep")\ndefault: fmt.Print("reject")\n}'
    add(
      val + 'switch strings.ToUpper(s)' + branch,
      'keep',
      'Comma-separated alternatives share one branch.',
      'strings.ToUpper(s)',
      's',
      '"TRACE"',
    )
    add(
      'switch ' + quote(upper + '!') + branch,
      'reject',
      'The extra punctuation prevents an exact match.',
      '"reject"',
      '"keep"',
      '"skip"',
    )
    add(
      'bad := ' +
        n +
        '\nswitch "TRACE" {\ncase ' +
        key +
        ': bad = 0\ndefault: bad++\n}\nfmt.Print(bad)',
      n + 1,
      'Unknown levels go through default exactly once.',
      'bad++',
      'bad--',
      'bad = 0',
    )
  },
}
