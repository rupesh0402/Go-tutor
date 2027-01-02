const { audit } = require('./targets')

function starter(signature) {
  const calls = audit
    .map(([input]) => '    fmt.Println(' + input + ')')
    .join('\n')
  const start = `package main

import (
    "fmt"
    "strings"
)

${signature} {
    counts := make(map[string]int)
    bad := 0
    for _, line := range lines {
        fields := strings.Fields(line)
        if len(fields) == 0 {
            // TODO 1. Count this rejected line before skipping it.
            continue
        }
        // TODO 2. Uppercase the first word and store it in level.
        level := fields[0]
        switch level {
        case "INFO", "WARN", "ERROR":
            // TODO 3. Increment the count for this level.
        default:
            // TODO 4. Count this unknown level as rejected.
        }
    }
    // Return both values here so even an empty input gets a result.
    return counts, bad
}

func main() {
${calls}
}
`
  return {
    start,
    output: audit.map(([, result]) => result).join('\n'),
    title: 'Write audit',
    task: 'Work through the four TODOs, then run the three calls. Return to your lesson to submit your own version.',
  }
}

function scratch(card, solved = false) {
  const body = solved ? card.code : card.question
  const imports = (card.code + card.helper).includes('strings.')
    ? 'import "strings"\n'
    : ''
  return {
    start:
      'package main\n\nimport "fmt"\n' +
      imports +
      '\n' +
      card.helper +
      '\nfunc main() {\n' +
      body.replace(/^/gm, '    ') +
      '\n}\n',
    output: card.output,
    title: 'Practise the basics',
    task:
      card.choices && !solved
        ? 'Replace ___ with Go code that produces the expected output.'
        : 'Run the snippet, change one input and predict the new output.',
  }
}
module.exports = { starter, scratch }
