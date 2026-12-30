// Deterministic teaching examples, never presented as a trace of learner code.
const channels = [
  [
    'Create a channel with capacity one',
    'producer ready  →  [ empty ]  →  worker ready',
  ],
  [
    'Send 7. The buffered send completes.',
    'producer ready  →  [ 7 ]  →  worker ready',
  ],
  [
    'Send 8. The buffer is full.',
    'producer waiting (8)  →  [ 7 ]  →  worker ready',
  ],
  [
    'Receive 7. The second send can finish.',
    'producer ready  →  [ 8 ]  →  worker owns 7',
  ],
  [
    'Producer closes the channel. Buffered values remain readable.',
    'producer done  →  [ 8 | closed ]  →  worker',
  ],
  [
    'Drain 8. The next receive reports ok == false.',
    'producer done  →  [ closed ]  →  worker exits',
  ],
]
const heap = [
  [
    'Allocate a slice with a large backing array. Placement depends on compiler analysis.',
    'stack: s  →  backing array [1 2 3 …]',
  ],
  [
    'Keep a small view. It retains the whole backing array.',
    's ─┬→ [1 2 3 …]\nview ─┘',
  ],
  ['Drop s. The live view still refers to the array.', 'view → [1 2 3 …]'],
  [
    'Copy the view and drop the old reference.',
    'view → [1]\nold array unreachable',
  ],
  [
    'A later collection may reclaim unreachable memory. Returning it to the OS is separate.',
    'live → [1]   old storage reusable',
  ],
]
function trace(id) {
  if (
    [
      'square',
      'send',
      'pool',
      'merge',
      'blocked',
      'parallel',
      'lostwrites',
      'schedule',
      'closedlab',
    ].includes(id)
  )
    return channels
  if (
    [
      'snapshot',
      'batch',
      'retain',
      'escape',
      'collect',
      'boundsLab',
      'allocations',
    ].includes(id)
  )
    return heap
}
module.exports = { trace }
