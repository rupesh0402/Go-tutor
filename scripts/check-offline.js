// Run the exact packaged runtime and programs without network access or a DOM.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { Worker } = require('node:worker_threads')
const html = fs.readFileSync(process.argv[2] || 'dist/Go-Tutor.html', 'utf8')
const field = (name) =>
  JSON.parse(html.split('const ' + name + '=')[1].split('\n')[0])
const data = field('data'),
  binary = field('binary')
const wrapper =
  "const {parentPort}=require('node:worker_threads');global.self=global;self.postMessage=x=>parentPort.postMessage(x);\n" +
  field('workerSource') +
  "\nparentPort.on('message', data=>self.onmessage({data}))"
async function run(source) {
  const worker = new Worker(wrapper, { eval: true })
  let timer
  try {
    return await new Promise((resolve, reject) => {
      worker.on('message', resolve)
      worker.on('error', reject)
      timer = setTimeout(() => reject(Error('Worker timed out')), 8000)
      worker.postMessage({ source, binary })
    })
  } finally {
    clearTimeout(timer)
    await worker.terminate()
  }
}
async function verify() {
  assert.equal(data.lessons.length, 75)
  assert.deepEqual(
    data.cards,
    require('../src/lessons/learning/prediction-cards'),
  )
  for (const lesson of data.lessons)
    assert.deepEqual(
      lesson.quiz,
      require('../src/lessons/catalog/exam')[lesson.id],
    )
  assert.ok(data.lessons.slice(0, 18).every((l) => l.browser))
  assert.ok(data.lessons.filter((l) => l.browser).length >= 47)
  const starters = data.lessons.filter((l) => l.practice)
  assert.equal(starters.length, 18)
  for (const { practice, id } of starters) {
    assert.equal((await run(practice.solved)).trim(), practice.output, id)
    assert.notEqual((await run(practice.start)).trim(), practice.output, id)
  }
  console.log('18 browser starters and repairs verified')
  let passed = 0
  for (const lesson of data.lessons.filter((l) => l.browser)) {
    const result = await run(lesson.code)
    if (result.trim() !== lesson.output) {
      console.error(lesson.name, result.slice(0, 150))
      process.exitCode = 1
    } else passed++
  }
  assert.match(
    await run('package main\nimport "os"\nfunc main(){}'),
    /full tutor/,
  )
  assert.match(await run('// empty'), /package/)
  console.log(passed + ' runnable programs verified')
}
verify().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
