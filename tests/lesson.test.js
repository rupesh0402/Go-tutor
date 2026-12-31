const test = require('node:test')
const assert = require('node:assert/strict')
const { inspect, guidance } = require('../src/engine')
const start = 'package main\n\n'
const imports = start + 'import "fmt"\n\n'
const body = imports + 'func main() {\n'
const solution = body + '\tfmt.Println("Hello, Go!")\n}\n'
for (const [name, source, expected] of [
  ['empty file', '', /package main/],
  ['partial package declaration', 'package ma', /package main/],
  ['package ready', start, /Import/],
  ['unquoted path', start + 'import fmt', /double quotes/],
  ['import ready', imports, /func main/],
  ['unclosed function', body, /expected/],
  ['empty function', body + '}', /Inside main/],
  [
    'incorrect greeting needs verification',
    solution.replace('Go!', 'go!'),
    /Run and Check/,
  ],
  ['ready for manual verification', solution, /Run and Check/],
  ['Windows line endings', solution.replaceAll('\n', '\r\n'), /Run and Check/],
  ['wrong package', 'package library', /package main/],
]) {
  test(name, async () =>
    assert.match(guidance('hello', source, await inspect(source)), expected),
  )
}
