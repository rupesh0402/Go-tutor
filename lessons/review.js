// These are review prompts, not claims of static correctness.
function reviewSource(source, lesson) {
  if (/\bpanic\(/.test(source))
    return 'Review panic calls. Could a caller recover from this failure through an error return?'
  if (/\bgo\s+(?:func|\w+)/.test(source))
    return 'Trace each goroutine to its exit. Test cancellation and try go test -race on a supported toolchain.'
  if (/fmt\.Errorf\(/.test(source) && !source.includes('%w'))
    return 'If callers need the cause, wrap it with %w and test errors.Is.'
  if (/\bappend\(/.test(source))
    return 'Check slice ownership. If the result size is predictable, benchmark preallocation.'
  if (lesson.track === 'interviews')
    return 'Explain time and auxiliary space. Identify one input that reaches the worst case.'
  return (
    lesson.reviewNote ||
    'Check naming and edge cases. Save, run go fmt ./... and go vet ./... in the lesson folder.'
  )
}
module.exports = { reviewSource }
