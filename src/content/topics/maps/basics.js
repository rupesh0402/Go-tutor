module.exports = {
  ...{
    id: 'maps',
    title: 'Count by key',
    rule: 'A map pairs a key with a value. A missing int key reads as zero. Use make before writing to a new map.',
  },
  tips: [
    'A string key names an entry. Reading a missing key gives the zero value for the map’s value type.',
    'Incrementing a key reads the current count, adds one and writes it back.',
    'Trace only the value under the named key. An assignment can set a nonzero starting count.',
    'len on a map counts distinct keys. Looking up a key gives the count stored there.',
    'Go keeps differently spelled keys separate unless you normalize them yourself.',
  ],
  teach(add, variant, vars) {
    const { key, n, quote, word } = vars
    const map = 'm := make(map[string]int)\nlevel := ' + key + '\n'
    add(
      map + 'fmt.Print(m[level])',
      0,
      'A missing int value reads as zero. This lookup does not add a key.',
      'm[level]',
      'm[level]+1',
      'len(level)',
    )
    add(
      map + 'm[level]++\nfmt.Print(m[level])',
      1,
      'The first increment stores one under this key.',
      'm[level]++',
      'm[level]--',
      'm[level] = 2',
    )
    add(
      map + 'm[level] = ' + n + '\nm[level]++\nfmt.Print(m[level])',
      n + 1,
      'The new count is the old count plus one.',
      'm[level]++',
      'm[level] = 1',
      'm[level]--',
    )
    add(
      map + 'm[level]++\nm[level]++\nfmt.Print(len(m))',
      1,
      'The map has one distinct key, even after two updates.',
      'len(m)',
      'm[level]',
      'len(level)',
    )
    add(
      map + 'm[level]++\nm[' + quote(word) + ']++\nfmt.Print(len(m))',
      2,
      'Without normalization the two spellings are distinct keys.',
      'len(m)',
      'm[level]',
      'len(level)',
    )
  },
}
