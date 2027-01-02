// Each pair tests the same idea in two different situations.
const pairs = {
  hello: [
    [
      'A file contains only // package main. What happens when Go reads it?',
      'It reaches EOF looking for a package',
      'It starts the program',
      'If // marks a note to a reader, what code remains on that line?',
      'Go ignores everything after // on that line. EOF means end of file. The first declaration of a runnable program must be package main.',
    ],
    [
      'A program has package main and func main() { /* say Hi */ }. What appears in the terminal?',
      'Nothing',
      'Hi',
      'What operation inside the braces sends text to the screen?',
      'Go calls main after initialization. A comment does nothing. Importing fmt makes printing available, and calling fmt.Println actually prints a line.',
    ],
  ],
  add: [
    [
      'func double(n int) int { return n + n } — what does double(4) give its caller?',
      '8',
      '4',
      'Replace both occurrences of n with 4. What expression remains?',
      'The input is 4. The return expression adds 4 and 4 and sends 8 back to the caller.',
    ],
    [
      'If x := double(3), does the terminal display 6?',
      'No',
      'Yes',
      'Where is the call to a printing function?',
      'Returning a value lets the caller store it in x. Printing is a separate operation.',
    ],
  ],
  bill: [
    [
      'A shop charges one fixed delivery fee per order. Which value belongs in a constant?',
      'Delivery fee',
      'Item count',
      'Which value stays the same when you order more items?',
      'A constant keeps its value. A variable can hold a different quantity for each order.',
    ],
    [
      'With const fee = 2, can the next line assign fee = 4?',
      'No',
      'Yes',
      'Which declaration would let you change the value later?',
      'Go rejects reassignment to a constant. Use a variable for a changing fee.',
    ],
  ],
  mean: [
    [
      'What is float64(5 / 2)?',
      '2',
      '2.5',
      'Which runs first, the division or the conversion?',
      'Both operands are integers. Division discards the fraction before conversion.',
    ],
    [
      'What is float64(7) / 2?',
      '3.5',
      '3',
      'What type is the left operand when division starts?',
      'Converting first makes this floating-point division.',
    ],
  ],
  even: [
    [
      'Is 0 % 2 == 0 true?',
      'Yes',
      'No',
      'What remains after dividing zero by two?',
      'Zero has no remainder, so it is even.',
    ],
    [
      'Is -3 % 2 == 0 true?',
      'No',
      'Yes',
      'Can pairs account for all three units?',
      'The remainder is -1, so the comparison is false.',
    ],
  ],
  clamp: [
    [
      'If n is 0, does if n < 0 run its body?',
      'No',
      'Yes',
      'Does < include equality?',
      'A strict comparison excludes the boundary.',
    ],
    [
      'Does if n >= 100 run for n equal to 100?',
      'Yes',
      'No',
      'What does the equals sign add?',
      'The condition includes the boundary value.',
    ],
  ],
  label: [
    [
      'A switch has cases 200 and 404. Where does 500 go?',
      'default',
      '404',
      'Does Go choose the nearest number or an exact match?',
      'With no matching case, Go selects default if present.',
    ],
    [
      'After a matching case finishes normally, does the next case also run?',
      'No',
      'Yes',
      'What would an explicit fallthrough change?',
      'Go exits the switch unless the case explicitly falls through.',
    ],
  ],
  sum: [
    [
      'How often does for i := 1; i < 3; i++ run its body?',
      '2 times',
      '3 times',
      'Is the condition true when i reaches 3?',
      'Only 1 and 2 pass the test. The loop checks before every iteration.',
    ],
    [
      'What if i starts at 3 and the condition is i <= 3?',
      'Once',
      'Never',
      'Does 3 satisfy the first test?',
      'Equality allows one iteration. The increment then takes i to 4.',
    ],
  ],
  positive: [
    [
      'For []int{-2, 7}, what is x on the first pass of for _, x := range nums?',
      '-2',
      '0',
      'Which position receives the index?',
      'The first result is the index. The second is the element. The underscore discards the index.',
    ],
    [
      'What does for i := range []int{9} give i?',
      '0',
      '9',
      'Which result do you keep with one variable?',
      'One variable receives the index, starting at zero.',
    ],
  ],
  filter: [
    [
      'a := []int{2}; b := append(a, 4). What is len(a)?',
      '1',
      '2',
      'Which variable receives the longer slice?',
      'Append returns a new slice description. The original length stays the same.',
    ],
    [
      'After a = append(a, 6), starting with a single element, what is len(a)?',
      '2',
      '1',
      'Where is the returned slice stored this time?',
      'Assigning the result back updates the length visible through a.',
    ],
  ],
  clone: [
    [
      'a := []int{3}; b := a[:]; b[0] = 8. What is a[0]?',
      '8',
      '3',
      'Did slicing allocate separate storage for the elements?',
      'Both slices refer to the same underlying array.',
    ],
    [
      'Now b := make([]int, 1); copy(b, a). Does writing b[0] change a[0]?',
      'No',
      'Yes',
      'Where did make put the destination element?',
      'The destination has its own array. Copy transfers the integer value.',
    ],
  ],
  letters: [
    [
      'In UTF-8, é uses two bytes. What is len("é")?',
      '2',
      '1',
      'Does len measure bytes or code points?',
      'The length of a Go string counts bytes.',
    ],
    [
      'How often does range iterate over "aé"?',
      '2 times',
      '3 times',
      'How many Unicode code points are present?',
      'Range decodes one rune per iteration, even when a rune occupies several bytes.',
    ],
  ],
  count: [
    [
      'What is m["tea"] in an empty map[string]int?',
      '0',
      'An error',
      'What is the zero value for int?',
      'A missing key yields the zero value of the map’s element type.',
    ],
    [
      'After m := map[string]int{}; m["tea"]++, what is m["tea"]?',
      '1',
      '0',
      'What value gets incremented?',
      'The absent key reads as zero and the increment stores one.',
    ],
  ],
  find: [
    [
      'A map stores "tea" with value 0. For v, ok := m["tea"], what is ok?',
      'true',
      'false',
      'Does ok describe the value or the presence of the key?',
      'The key exists even though its value is zero.',
    ],
    [
      'If you delete "tea", does v alone distinguish the missing key from a stored zero?',
      'No',
      'Yes',
      'Which value would each lookup return?',
      'Both yield zero. The second result distinguishes them.',
    ],
  ],
  bump: [
    [
      'x := 3; p := &x; *p = 5. What is x?',
      '5',
      '3',
      'Whose address is stored in p?',
      'The star dereferences the pointer, so the assignment writes to x.',
    ],
    [
      'x := 3; y := x; y++. What is x?',
      '3',
      '4',
      'Did y receive an address or an integer?',
      'Assignment copied the integer. Incrementing y leaves x alone.',
    ],
  ],
  area: [
    [
      'In func (r Rect) Area() int, what does r represent?',
      'The rectangle receiving the call',
      'The returned number',
      'Which name would you use to read the width field?',
      'The receiver r gives the method access to that rectangle’s fields.',
    ],
    [
      'If a and b are different rectangles, whose fields does b.Area() read?',
      'b’s',
      'a’s',
      'Which value appears before the dot?',
      'The expression before the dot supplies the receiver.',
    ],
  ],
  cli: [
    [
      'What happens if you read args[0] from an empty slice?',
      'A panic',
      'An empty string',
      'Which indices exist when the length is zero?',
      'An empty slice has no valid index. Check length before indexing.',
    ],
    [
      'Does []string{""} have a valid index 0?',
      'Yes',
      'No',
      'Is an empty name the same as no argument?',
      'The element exists. Checking its contents is a separate step.',
    ],
  ],
  receive: [
    [
      'A buffered channel holds 2 and 3 when closed. How many values will range read?',
      '2',
      '0',
      'Does closing discard values already sent?',
      'Range drains buffered values before ending.',
    ],
    [
      'An open channel is empty. With a sender still possible, what does a receive do?',
      'Waits',
      'Returns zero immediately',
      'Has the sender signaled that no more values will arrive?',
      'An empty open channel blocks a receive. A closed, drained channel yields the zero value immediately.',
    ],
  ],
}

function card(id, step = 0, misses = 0) {
  const item = pairs[id]?.[step]
  if (!pairs[id] && step === 1) {
    const e = require('../catalog/examples')[id]
    if (e) {
      const { before, after, changed } = e[8]
      return {
        prompt:
          'In Experiment, replace ' +
          before +
          ' with ' +
          after +
          '. What will it print?',
        answer: changed,
        choices: [changed, e[4]].sort(),
        probe: misses ? e[1] : '',
        why: e[1],
      }
    }
  }
  if (!item) {
    if (step || pairs[id]) return
    const l = require('../../lesson').lookup(id)
    if (!l) return
    const prompt = l.hints[0].includes('?')
      ? l.hints[0].split('?')[0] + '?'
      : 'What could go wrong if you skip this check?'
    return {
      prompt,
      probe: l.hints[0].includes('?') ? '' : l.hints[0],
      choices: [],
      why: l.concept + ' ' + l.hints[1],
    }
  }
  const [prompt, answer, other, probe, why] = item
  return {
    prompt,
    answer,
    choices: [answer, other].sort(),
    probe: misses ? probe : '',
    why,
  }
}

// Keep a single lesson's discussion in memory. It never changes grading history.
function discussion() {
  let key, step, misses, feedback
  return (lesson, action) => {
    if (!lesson) return
    if (key !== lesson.key || action === 'again') {
      key = lesson.key
      step = misses = 0
      feedback = ''
    }
    const current = card(lesson.id, step, misses)
    if (!current) return
    if (action === 'next' && feedback) {
      step++
      misses = 0
      feedback = ''
      return card(lesson.id, step)
    }
    if (!feedback && (action === 'tell' || current.choices.includes(action))) {
      if (action !== 'tell' && action !== current.answer && ++misses < 2)
        return card(lesson.id, step, misses)
      feedback = current.answer
        ? current.answer + '. ' + current.why
        : current.why
    }
    return feedback ? { feedback, more: !!card(lesson.id, step + 1) } : current
  }
}
module.exports = { card, discussion }
