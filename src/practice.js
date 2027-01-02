// Create a folder where a learner can solve one question and test the answer.
const fs = require('node:fs')
const path = require('node:path')
const all = [
  ...require('./content/interview-practice'),
  ...require('./content/bugs'),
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

function create(id, root = process.cwd(), { resume = false } = {}) {
  const q = all.find((item) => item.id === id)
  if (!q) throw new Error('Unknown question: ' + id)
  const dir = path.join(root, 'practice-' + id)
  try {
    fs.mkdirSync(dir)
  } catch (error) {
    // The editor can reopen an attempt. Never replace files or follow links.
    if (
      resume &&
      error.code === 'EEXIST' &&
      fs.lstatSync(dir).isDirectory() &&
      fs.lstatSync(path.join(dir, 'main.go')).isFile()
    )
      return dir
    throw error
  }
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
