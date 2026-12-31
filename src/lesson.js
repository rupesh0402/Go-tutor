const previous = [
  ...require('./lessons/basics'),
  ...require('./lessons/collections'),
  ...require('./lessons/types'),
  ...require('./lessons/backend'),
  ...require('./lessons/concurrency'),
  ...require('./lessons/algorithms'),
]
const all = [
  ...previous,
  ...require('./lessons/language'),
  ...require('./lessons/runtime'),
  ...require('./lessons/systems'),
  ...require('./lessons/debugging'),
  ...require('./lessons/refresher'),
  ...require('./lessons/production'),
  ...require('./lessons/engineering'),
]
const catalog = new Map(all.map((l) => [l.id, l]))
if (catalog.size !== all.length) throw Error('Duplicate lesson ID')
const lookup = (id) => catalog.get(id)

// Each track builds on the previous one. Keep persisted IDs stable.
const tracks = {
  basics: 'hello add bill mean even clamp label sum',
  collections: 'positive filter clone letters count find',
  foundations: 'bump area cli receive',
  refresher: 'invoice audit batch window wallet',
  types: 'describe typed parse unique',
  concurrency: 'square send parallel pool merge retry',
  tools: 'reader cleanup stream flags table config transaction',
  language: 'boundsLab assertion reflecttags transform mockstore refactor',
  runtime: 'schedule retain escape collect allocations closedlab',
  systems: 'sqlquery dedupe quorum health incident',
  services: 'project jsonReply middleware client cache limiter observe server',
  debugging: 'snapshot phantom lostwrites blocked',
  interviews: 'search tree paths coins rain pair',
}
const lessons = Object.entries(tracks).flatMap(([track, ids]) =>
  ids.split(' ').map((id) => {
    const lesson = lookup(id)
    if (!lesson || lesson.track) throw Error('Invalid course ID: ' + id)
    lesson.track = track
    return lesson
  }),
)
if (lessons.length !== all.length) throw Error('Missing course lesson')
lessons.forEach(
  (l, i) => (l.name = String(i + 1).padStart(2, '0') + ' · ' + l.title),
)
lessons.lookup = lookup
lessons.all = all
module.exports = lessons
