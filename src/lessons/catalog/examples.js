// The dialogue and visualization views use the demonstrations with a second input.
const { demos } = require('../../content/catalog')
module.exports = Object.fromEntries(
  Object.entries(demos).filter(([, demo]) => demo[8]),
)
