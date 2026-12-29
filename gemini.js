// Server-side helper. Never pass credentials in a URL or model prompt.
async function generate(
  prompt,
  {
    apiKey = process.env.GEMINI_API_KEY,
    model = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
    request = globalThis.fetch,
    signal = AbortSignal.timeout(45000),
  } = {},
) {
  if (!apiKey?.trim()) throw Error('Set GEMINI_API_KEY.')
  if (!/^gemini-[a-z0-9.-]+$/.test(model)) throw Error('Invalid Gemini model.')
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 8000)
    throw Error('Provide a prompt of 1–8000 characters.')
  let response
  try {
    response = await request(
      'https://generativelanguage.googleapis.com/v1beta/models/' +
        model +
        ':generateContent',
      {
        method: 'POST',
        redirect: 'error',
        signal,
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey.trim(),
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 2048 },
        }),
      },
    )
  } catch {
    throw Error(
      signal.aborted
        ? 'Gemini request stopped or timed out.'
        : 'Could not reach Gemini.',
    )
  }
  if (!response.ok) {
    const hint = {
      400: 'Check the request and API key.',
      401: 'Check the API key.',
      403: 'Check API key permissions.',
      404: 'Check GEMINI_MODEL.',
      429: 'Check quota and rate limits.',
    }
    throw Error(
      'Gemini HTTP ' +
        response.status +
        '. ' +
        (hint[response.status] || 'Retry later.'),
    )
  }
  const data = await response.json().catch(() => null)
  const candidate = data?.candidates?.[0]
  if (candidate?.finishReason && candidate.finishReason !== 'STOP')
    throw Error('Gemini stopped before completing the response.')
  const parts = candidate?.content?.parts
  const text =
    Array.isArray(parts) &&
    parts
      .filter((p) => !p?.thought && typeof p?.text === 'string')
      .map((p) => p.text)
      .join('')
      .trim()
  if (!text) throw Error('Gemini returned no text.')
  return text
}
module.exports = { generate }
