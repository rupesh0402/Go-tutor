const assert = require('node:assert/strict')
const test = require('node:test')
const { runnerEnv } = require('../src/engine')
const lessons = require('../src/lesson')

test('managed checks exclude credentials and shell integrations', () => {
  const env = runnerEnv({
    PATH: '/bin',
    PASSWORD: 'dummy',
    GITHUB_TOKEN: 'dummy',
    SSH_AUTH_SOCK: 'dummy',
    GOFLAGS: '-x',
    CUSTOM_SECRET: 'dummy',
  })
  for (const key of [
    'PASSWORD',
    'GITHUB_TOKEN',
    'SSH_AUTH_SOCK',
    'CUSTOM_SECRET',
  ])
    assert.equal(env[key], undefined)
  assert.equal(env.PATH, '/bin')
  assert.equal(env.GOFLAGS, '')
  assert.equal(env.GOENV, 'off')
})
test('catalog entries have stable safe IDs, prompts and practice checks', () => {
  for (const lesson of lessons) {
    assert.match(lesson.id, /^[a-zA-Z]+$/)
    assert.ok(lesson.title && lesson.goal && lesson.concept && lesson.example)
    assert.ok(lesson.hints.length === 2 && lesson.hints.every(Boolean))
    if (!['hello', 'table'].includes(lesson.id))
      assert.ok(lesson.signature && lesson.test)
  }
})
