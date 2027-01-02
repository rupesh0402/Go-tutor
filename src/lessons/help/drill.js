// Each exercise runs independently in package main. Examples illustrate a related idea.
function drill(
  id,
  title,
  signature,
  goal,
  concept,
  example,
  clue,
  step,
  test,
  imports = [],
  support = '',
) {
  return {
    id,
    title,
    signature,
    goal,
    concept,
    example,
    hints: [clue, step],
    test,
    imports,
    support,
    task: [signature, goal].filter(Boolean).join(' · '),
    fn: signature?.match(/^func (\w+)/)?.[1] || 'main',
  }
}
module.exports = drill
