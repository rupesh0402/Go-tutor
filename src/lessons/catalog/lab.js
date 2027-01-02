const drill = require('../help/drill')

// Keep each independent exercise, regression test and worked solution together.
module.exports = function lab(spec) {
  const l = drill(
    spec.id,
    spec.title,
    spec.signature,
    spec.goal,
    spec.concept,
    spec.example,
    spec.hints[0],
    spec.hints[1],
    spec.test,
    spec.imports,
    spec.support,
  )
  return {
    ...l,
    broken: spec.broken,
    repair: spec.repair,
    experiment: spec.experiment,
    reviewNote: spec.reviewNote,
  }
}
