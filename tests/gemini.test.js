const test = require('node:test')
const assert = require('node:assert/strict')
const { generate } = require('../scripts/gemini')
test('send only the prompt and return visible text', async () => {
  const apiKey = 'mock-secret'
  const result = await generate('test prompt', {
    apiKey,
    model: 'gemini-test',
    request: async (url, options) => {
      assert.equal(
        url,
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-test:generateContent',
      )
      assert.equal(options.headers['x-goog-api-key'], apiKey)
      assert.equal(options.redirect, 'error')
      assert.ok(!options.body.includes(apiKey))
      assert.equal(
        JSON.parse(options.body).contents[0].parts[0].text,
        'test prompt',
      )
      return Response.json({
        candidates: [
          {
            content: {
              parts: [{ thought: true, text: 'hidden' }, { text: 'ok' }],
            },
          },
        ],
      })
    },
  })
  assert.equal(result, 'ok')
})
test('reject missing credentials and invalid model names offline', async () => {
  await assert.rejects(generate('x', { apiKey: '' }), /GEMINI_API_KEY/)
  await assert.rejects(
    generate('x', { apiKey: 'mock', model: '../x' }),
    /Invalid/,
  )
})
test('omit provider errors, keys and incomplete output', async () => {
  const run = (request) =>
    generate('test', { apiKey: 'mock-secret', model: 'gemini-test', request })
  await assert.rejects(
    run(async () => new Response('mock-secret', { status: 429 })),
    /^Error: Gemini HTTP 429\. Check quota and rate limits\.$/,
  )
  await assert.rejects(
    run(async () => {
      throw Error('mock-secret')
    }),
    /^Error: Could not reach Gemini\.$/,
  )
  await assert.rejects(
    run(async () => Response.json({})),
    /no text/,
  )
  await assert.rejects(
    run(async () =>
      Response.json({ candidates: [{ finishReason: 'MAX_TOKENS' }] }),
    ),
    /stopped/,
  )
})
