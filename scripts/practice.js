// Create a folder where a learner can solve one question and test the answer.
const fs = require('node:fs')
const path = require('node:path')
const all = [
  ...require('../src/content/interview-practice'),
  ...require('../src/content/bugs'),
]

const test = (want) => `package main

import (
    "os"
    "os/exec"
    "strings"
    "testing"
)

func TestAnswer(t *testing.T) {
    args := []string{"run", "."}
    if os.Getenv("RACE") == "1" {
        args = []string{"run", "-race", "."}
    }
    out, err := exec.Command("go", args...).CombinedOutput()
    want := ${JSON.stringify(want)}
    if got := strings.TrimSpace(string(out)); err != nil || got != want {
        t.Fatalf("got:\\n%s\\nwant:\\n%s", got, want)
    }
}
`

function create(id, root = process.cwd()) {
  const q = all.find((item) => item.id === id)
  if (!q) throw new Error('Unknown question: ' + id)
  const dir = path.join(root, 'practice-' + id)
  fs.mkdirSync(dir) // fails rather than overwriting earlier work
  const task = '// ' + q.task + '\n// Expected output: ' + q.output + '\n'
  const files = {
    'go.mod': 'module practice\n\ngo 1.22\n',
    'main.go': task + (q.starter || 'package main\n\nfunc main() {\n}\n'),
    'main_test.go': test(q.output),
  }
  for (const [name, body] of Object.entries(files))
    fs.writeFileSync(path.join(dir, name), body)
  return dir
}

module.exports = { create, all }
if (require.main === module) {
  const id = process.argv[2]
  if (!id) console.log(all.map((q) => q.id).join('\n'))
  else console.log('Solve ' + create(id) + '/main.go, then run: go test')
}
