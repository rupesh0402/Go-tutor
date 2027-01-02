const examples = require('../../content/catalog').demos
function program(id) {
  const [, , , body, , change, , decl = ''] = examples[id]
  return [
    '// ' + change,
    'package main',
    '',
    'import "fmt"',
    '',
    decl,
    'func main() {',
    '    ' + body.replaceAll('\n', '\n    '),
    '}',
    '',
  ].join('\n')
}
module.exports = { examples, program }
