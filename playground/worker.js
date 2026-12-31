// Dispose this worker after one run. The parent enforces a wall-clock limit.
self.onmessage = async ({ data }) => {
  try {
    self.source = data.source
    const zipped = Uint8Array.from(atob(data.binary), (c) => c.charCodeAt(0))
    const stream = new Blob([zipped])
      .stream()
      .pipeThrough(new DecompressionStream('gzip'))
    const go = new Go()
    const { instance } = await WebAssembly.instantiate(
      await new Response(stream).arrayBuffer(),
      go.importObject,
    )
    await go.run(instance)
    self.postMessage(
      self.result || 'The interpreter stopped before producing a result.',
    )
  } catch (error) {
    self.postMessage(
      'Unable to run this example. Use a browser with WebAssembly and gzip support. ' +
        error.message,
    )
  }
}
