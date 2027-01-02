// Package a self-contained local reader. Only the optional build uses a third party module.
const fs = require('node:fs'),
  path = require('node:path')
const { execFileSync } = require('node:child_process')
const { gzipSync } = require('node:zlib')
const { Script } = require('node:vm')
const lessons = require('../src/lesson')
const { examples, program } = require('../src/lessons/catalog/foundations')
const { stage, glossary } = require('../src/lessons/learning/journey')
const { scenes, preferred } = require('../src/lessons/help/visuals')
const bank = require('../src/lessons/catalog/exam')
const bench = require('../src/lessons/views/workbench')
const root = path.resolve(__dirname, '..')
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8')
const cwd = path.join(root, 'playground')
const go = (...args) =>
  execFileSync('go', args, {
    cwd,
    env: { ...process.env, GOOS: 'js', GOARCH: 'wasm', GOWORK: 'off' },
    encoding: 'utf8',
  }).trim()
const goroot = go('env', 'GOROOT')
const runtime = ['lib', 'misc']
  .map((folder) => path.join(goroot, folder, 'wasm', 'wasm_exec.js'))
  .find((file) => fs.existsSync(file))
const dest = path.join(root, 'dist')
fs.mkdirSync(dest, { recursive: true })
const wasm = path.join(dest, 'go.wasm')
go('build', '-trimpath', '-ldflags=-s -w', '-o', wasm, '.')
const yaegi = JSON.parse(go('list', '-m', '-json', 'github.com/traefik/yaegi'))
// The interpreter predates several Go features and has different nil-interface semantics.
const fullGo = new Set([
  'describe',
  'typed',
  'retry',
  'transform',
  'schedule',
  'collect',
  'quorum',
  'incident',
  'coins',
  'rain',
])
const data = {
  handbook: require('../src/lessons/views/handbook').html(),
  scenes,
  cards: require('../src/lessons/learning/prediction-cards'),
  terms: glossary,
  credits:
    'Yaegi ' +
    yaegi.Version +
    ' by Traefik Labs and contributors\nhttps://github.com/traefik/yaegi\n' +
    read(yaegi.Dir, 'LICENSE') +
    '\nGo runtime and standard library\n' +
    read(
      fs.existsSync(path.join(goroot, 'LICENSE'))
        ? goroot
        : path.dirname(goroot),
      'LICENSE',
    ),
  lessons: lessons.map((l) => {
    const e = examples[l.id],
      code = program(l.id)
    return {
      id: l.id,
      name: l.name,
      title: l.title,
      concept: l.concept,
      goal: l.goal,
      task: l.task,
      stage: stage(l.id).title,
      scene: preferred(l.id),
      code,
      rule: e[1],
      change: e[5],
      output: e[4],
      extra: e[8] ? 'After the edit · ' + e[8].changed + '\n' + e[1] : e[2],
      quiz: bank[l.id],
      practice: bench.exercise(l),
      recommended: bench.available(l.id)
        ? require('../src/lessons/help/coaching').reference(l)
        : undefined,
      help: bench.guide(l),
      reference: l.repair || require('../src/lessons/catalog/answers')[l.id],
      browser:
        !fullGo.has(l.id) &&
        (!e[7]?.includes('import (') ||
          /import \(\s*"strings"\s*\)/.test(e[7])),
    }
  }),
}
const replacements = {
  DATA: data,
  WORKER: read(runtime) + '\n' + read(cwd, 'worker.js'),
  WASM: gzipSync(fs.readFileSync(wasm), { level: 9 }).toString('base64'),
}
const result = read(cwd, 'template.html')
  .replace('/*FEEDBACK*/', () => bench.feedback.toString())
  .replace(/@@(DATA|WORKER|WASM)@@/g, (_, key) =>
    JSON.stringify(replacements[key]).replaceAll('<', '\\u003c'),
  )
new Script(result.split('<script>')[1].split('</script>')[0])
fs.writeFileSync(path.join(dest, 'Go-Tutor.html'), result)
console.log('Built dist/Go-Tutor.html · ' + data.lessons.length + ' examples')
