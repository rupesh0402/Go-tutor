const groups = [
  require('./topics/variables/basics'),
  require('./topics/conversions/basics'),
  require('./topics/booleans/basics'),
  require('./topics/loops/basics'),
  require('./topics/log-classification/basics'),
  require('./topics/bounds/basics'),
  require('./topics/strings/basics'),
  require('./topics/switch/basics'),
  require('./topics/maps/basics'),
  require('./topics/multiple-returns/basics'),
]
const sets = groups.map(({ id, title, rule }) => ({ id, title, rule }))
const quote = JSON.stringify
function build(variant) {
  const n = [3, 6, 9][variant],
    word = ['info', 'wArn', 'Error'][variant],
    upper = word.toUpperCase()
  const line = quote(
    ['  info   saved', '\twArn disk full ', 'Error   bad file name'][variant],
  )
  const empty = quote(['   ', '\t', ' \n '][variant])
  const cards = []
  function add(code, output, why, part, alt1, alt2, helper = '') {
    const set = sets[Math.floor(cards.length / 5)]
    const key = set.id + '-' + (cards.length % 5) + '-' + variant
    const fill = (cards.length + variant) % 2 === 1
    const answer = fill ? part : String(output)
    const choices = fill ? [part, alt1, alt2] : undefined
    if (choices) {
      const shift = (cards.length * 2 + variant) % 3
      choices.push(...choices.splice(0, shift))
    }
    cards.push({
      key,
      tip: groups[Math.floor(cards.length / 5)].tips[cards.length % 5],
      set: set.id,
      code,
      output: String(output),
      why,
      helper,
      answer,
      choices,
      question: fill
        ? code.slice(0, code.lastIndexOf(part)) +
          '___' +
          code.slice(code.lastIndexOf(part) + part.length)
        : code,
    })
  }
  const vars = {
    n,
    word,
    upper,
    line,
    empty,
    quote,
    nums: '[]int{' + n + ', 0, -1}',
    fields: 'f := strings.Fields(' + line + ')\n',
    blank: 'f := strings.Fields(' + empty + ')\n',
    lines: '[]string{' + empty + ', ' + line + ', ""}',
    val: 's := ' + quote(word) + '\n',
    key: quote(upper),
  }
  for (const group of groups) group.teach(add, variant, vars)
  return cards
}
const [first, second, exam] = [0, 1, 2].map(build)
const practice = sets.flatMap((s) =>
  [...first, ...second].filter((c) => c.set === s.id),
)
// Interleave the concepts so the last question of each group requires recall.
const test = Array.from({ length: 5 }, (_, i) =>
  sets.map((_, j) => exam[j * 5 + i]),
).flat()
module.exports = { sets, practice, test }
