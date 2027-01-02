module.exports = {
  ...{
    id: 'case',
    title: 'Normalize text',
    rule: 'strings.ToUpper returns a new string. Use the result to compare different spellings.',
  },
  tips: [
    'Use the strings package to convert lowercase letters to uppercase.',
    'A function can return a new value without changing its input. Follow which value reaches Print.',
    'Split the line before converting the first word so the message stays separate.',
    'Adding strings joins their text. Changing case leaves punctuation in place.',
    'Equality compares the exact spelling of two strings. Convert to a shared case first.',
  ],
  teach(add, variant, vars) {
    const { quote, word, upper, fields } = vars
    const val = 's := ' + quote(word) + '\n'
    add(
      val + 'fmt.Print(strings.ToUpper(s))',
      upper,
      'ToUpper changes every lowercase letter in the result.',
      'strings.ToUpper(s)',
      's',
      'len(s)',
    )
    add(
      val + 'strings.ToUpper(s)\nfmt.Print(s)',
      word,
      'Ignoring the returned string leaves the original unchanged.',
      'Print(s)',
      'Print(strings.ToUpper(s))',
      'Print(len(s))',
    )
    add(
      fields + 'fmt.Print(strings.ToUpper(f[0]))',
      upper,
      'Pick the first word, then uppercase just that word.',
      'f[0]',
      'f[1]',
      '"other"',
    )
    add(
      val + 'fmt.Print(strings.ToUpper(s + "!"))',
      upper + '!',
      'Punctuation survives conversion. This is a different key.',
      's + "!"',
      's',
      '"!"',
    )
    add(
      val + 'fmt.Print(strings.ToUpper(s) == ' + quote(upper) + ')',
      true,
      'Normalize before comparing with an uppercase label.',
      'strings.ToUpper(s)',
      's',
      's + "!"',
    )
  },
}
