const chapters = require('../help/chapters')
const bugs = require('../../content/bugs')
const sheets = require('../../content/cheatsheet')
const questions = require('../../content/interview-practice')
const lessons = require('../../lesson')
const { examples, program } = require('../catalog/foundations')
const { guide } = require('./workbench')
const { prerequisites } = require('../help/guide')
const { catalog } = require('../../projects/catalog')
const { chapters: ledger } = require('../../projects/portfolio')
const tickets = require('../../projects/tickets')
const { randomBytes } = require('node:crypto')

const routes = {}
for (const [ids, topics] of [
  ['hello', 'start values functions'],
  ['add', 'functions values arithmetic'],
  ['bill', 'values arithmetic functions'],
  ['mean', 'arithmetic values functions'],
  ['invoice', 'arithmetic loops slices choices functions'],
  ['even clamp label quorum', 'choices arithmetic values'],
  ['sum', 'loops arithmetic choices'],
  ['positive', 'slices loops choices'],
  ['filter batch', 'append slices loops'],
  ['clone snapshot retain collect', 'copying slices append pointers'],
  ['letters window', 'text loops slices'],
  ['count', 'maps loops slices values functions'],
  ['find', 'lookup maps functions'],
  ['audit', 'text maps loops'],
  ['bump escape', 'pointers values functions'],
  ['area', 'structs functions pointers'],
  ['wallet', 'structs pointers loops'],
  ['cli', 'errors slices text functions'],
  ['receive square closedlab', 'channels loops functions'],
  ['describe typed assertion phantom', 'interfaces pointers errors'],
  ['parse', 'errors functions text'],
  ['unique transform', 'generic maps slices'],
  ['send merge blocked', 'channels coordination errors'],
  ['pool parallel schedule lostwrites', 'coordination channels generic'],
  ['retry incident', 'errors loops coordination'],
  ['reader cleanup stream flags', 'io errors interfaces'],
  ['table', 'testing functions choices'],
  ['config', 'json io errors'],
  ['transaction sqlquery', 'database errors interfaces'],
  ['boundsLab', 'slices choices lookup'],
  ['reflecttags', 'structs interfaces text'],
  ['mockstore', 'interfaces testing errors'],
  ['refactor', 'text loops append'],
  ['allocations', 'append text copying'],
  ['dedupe', 'lookup maps errors'],
  ['health project middleware client server', 'http errors functions'],
  ['jsonReply', 'json http structs'],
  ['cache limiter', 'coordination maps structs'],
  ['observe', 'http io coordination'],
  ['search', 'loops slices choices'],
  ['tree', 'pointers structs functions'],
  ['paths pair', 'maps lookup slices loops'],
  ['coins rain', 'slices loops arithmetic'],
]) {
  for (const id of ids.split(' ')) routes[id] = topics.split(' ')
}

// Read the first signatures aloud before asking the learner to implement them.
const firstSteps = {
  hello:
    'Use a file named main.go. Declare package main, import "fmt" and put your printing instruction inside func main(). The words between double quotes are the exact text to show.',
  add: 'Read add(a, b int) int as “take two whole numbers and give back one whole number”. The tests call add for you. Write package main, the function header and a pair of braces. Put return and the expression between the braces.',
  bill: 'Go gives you price and qty when the caller runs bill. For a value you calculate, use a name followed by := and the expression. For a fixed value, use const followed by its name, = and the value.',
  mean: 'The inputs are whole numbers, but the result after the closing parenthesis is float64. Work out the average of 3 and 4 by hand. Which operation needs to keep the half?',
  even: 'A bool can hold true or false. A comparison already produces one. For instance, n > 10 can be returned directly. What remainder would identify an even number?',
  clamp:
    'The parameter n is a local copy of one whole number. Each return finishes this call immediately. Think about returning early for the two values outside the allowed range and keeping the original in the middle.',
  label:
    'The input is a number and the output is text. Compare code to unquoted numbers in your cases. Put double quotes around each result. The default case handles every remaining code.',
  sum: 'A running total needs a name before the loop so it still exists afterward. Start at zero. If n is 3, the total after each addition should be 1, 3 and 6.',
  positive:
    'Read nums []int as “a list of whole numbers called nums”. The final int asks for a single number. For [4, -2, 0, 7], two values qualify. Start a counter at zero.',
  filter:
    'The caller already supplies nums. You need a second slice for the result. Start it with var result []int. After accepting an item, save the slice that append gives back. Skipping an item should leave result unchanged.',
  clone:
    'Both the input and result are slices of integers. A new variable alone can still share storage. For a direct copy, slices.Clone(src) expresses the intent. Import "slices" to use it. Another option is to allocate len(src) slots and use copy.',
  letters:
    'The argument s holds text. The final int means return a count. len([]rune(s)) counts code points correctly. If counting is the only goal, utf8.RuneCountInString(s) says exactly that. Import "unicode/utf8" for the latter.',
  count:
    'The caller supplies words, a slice of strings. You create the result. In map[string]int, the word is the key and the whole number is its count. Start with mp := make(map[string]int) before the loop. Use word for one item and words for the whole slice. Return the map after the loop.',
  find: 'The caller gives you a map as m. Creating a new empty one would lose the data you need. The result (int, bool) asks for two values. A stored zero and a missing key must give different answers.',
  bump: 'A *int stores the address of an integer or nil. First check whether the address exists. To change the original number, work with *p. No result type follows the parentheses, so the caller expects a change in place.',
  area: 'Use type to define the shape of one rectangle. A Rect value stores two whole numbers. The method needs its own receiver before its name, so a call like r.Area() can read the fields of r.',
  cli: 'Read args as a slice of text. Check its length before using args[0]. Each return needs two values. On success the second value is nil. On failure the second value explains the problem.',
  receive:
    'The arrow in <-chan int tells you this function can receive whole numbers. The caller creates the channel. A range loop receives values until the sender closes it and all queued values are read.',
}

// Start from one concrete observation a learner can make before implementation.
const projects = {
  miniintro: [
    'functions values io start',
    'Write the sentence you expect on paper. Underline the two parts that change. A function can build the text with fmt.Sprintf and return it. Let main print it once.',
    'What changes for a different age? Keep the punctuation and spacing the same.',
  ],
  minicalculator: [
    'arithmetic functions values io',
    'Price may include a fraction. Quantity counts whole units. Label both types before multiplying. Convert the quantity where the two values meet.',
    'Try a price of 1.25 and two units. Predict 2.5 before printing.',
  ],
  minidiscount: [
    'choices functions arithmetic',
    'Draw three groups for invalid input, ordinary prices and discounted prices. Write a separate rule for each.',
    'What should happen at −1, 99, 100 and 101?',
  ],
  minitable: [
    'loops io text',
    'Write three expected lines for 2. Identify the multiplier that changes on each line. Build a string with a line break after every result.',
    'Count the newline characters, including the last one.',
  ],
  miniexpenses: [
    'maps structs loops slices',
    'One Expense is a record. A slice holds the records in order. Your result needs one running total per category. Make an empty map before visiting the records.',
    'Food costs 8, travel costs 3 and a food refund is −2. Which two pairs remain?',
  ],
  minibank: [
    'structs pointers choices',
    'Draw the balance before a withdrawal. Decide whether the request is allowed before changing the account. A pointer receiver makes a successful change visible to the caller.',
    'Try the exact balance, one too much and zero. Check both the result and the balance.',
  ],
  minipayment: [
    'interfaces errors testing',
    'Treat charging as an action that can fail. Validate first. A small test implementation can count how many times you asked it to charge.',
    'How many calls should happen for a negative amount? What if a valid charge fails?',
  ],
  minipersist: [
    'json maps errors io',
    'Separate turning a map into bytes from putting bytes in a file. Reverse those steps when loading. Check each error before continuing.',
    'Save a pair of keys, read them back and compare both values. Then try invalid JSON.',
  ],
  minidb: [
    'database errors functions',
    'Keep the statement fixed. Supply the customer name as data. Inspect the recording driver in the test to see which calls it observes.',
    'Try a name containing an apostrophe. Does the SQL stay exactly the same?',
  ],
  minirest: [
    'http json choices',
    'List the allowed method, response type and body. Check the method before sending success headers. Use a recorder to inspect the result.',
    'What should a POST receive? Verify its body does not include the successful result.',
  ],
  miniguess: [
    'choices loops io',
    'Separate comparing two numbers from reading input. Test the comparison first. Then use it in a loop that can stop even when no more input arrives.',
    'Try a low guess, a high one and the secret. Also consider input that ends early.',
  ],
  minidownload: [
    'coordination channels generic slices',
    'Label each input with its position. Workers can finish out of order while storing results at the right position. Decide how to cap active work and wait for it.',
    'If the second call finishes first, which output slot changes?',
  ],
  wordfreq: [
    'text maps loops io',
    'Start with two words that only differ in case. Normalize first, then count. A map has no fixed order, so collect and sort its keys before printing.',
    'Predict the rows for “Red blue RED”. Which word should print first?',
  ],
  pipeline: [
    'channels coordination functions',
    'Draw the producer, worker and reader. Mark who closes each channel. For every send, ask how the sender can leave if the reader stops.',
    'What happens if the input closes without any values?',
  ],
  service: [
    'http coordination structs testing',
    'Start with one request in a recorder. Find the state two simultaneous requests would share. Protect the entire read and update operation.',
    'How could you verify that two increments were both preserved?',
  ],
  ticket104: [
    'testing coordination loops',
    'Record the initial balance and each operation. Compare the expected total with the observed total. Start with the smallest repeatable failure.',
    'Can your test catch the old defect and pass after the repair?',
  ],
  ticket207: [
    'copying slices testing',
    'Save a receipt and edit the returned value. Check whether the original record changes. Trace each slice back to its storage.',
    'Does a second read return the original receipt?',
  ],
  ticket310: [
    'maps lookup testing',
    'Trace a first request, a retry with the same ID and a different request. Mark the point at which the operation really succeeded.',
    'Which retries must have no further effect?',
  ],
}
const ledgerTopics = [
  'values arithmetic',
  'functions arithmetic',
  'choices testing',
  'loops slices',
  'copying append',
  'maps loops',
  'structs maps',
  'interfaces errors',
  'errors choices',
  'json io',
  'testing choices',
  'database errors',
  'channels maps',
  'http json',
  'http maps',
  'start functions',
  'testing start',
  'http coordination io',
]
const ledgerSteps = [
  'Write down the two amounts in cents. Keep the same unit through the subtraction.',
  'Move the arithmetic into a function. Call it again with spending greater than income.',
  'Compare spending just below, exactly at and just above the limit.',
  'Make a running total on paper. A refund has a sign. Follow that sign through the loop.',
  'Keep a copy of the old history. Add a record, then mutate the result and compare both lists.',
  'Think of the category as a key. Read the old amount before adding a signed change.',
  'Read one Entry at a time. Identify which field chooses a key and which field changes the total.',
  'Pretend a storage operation fails. A small fake can record calls and return an error.',
  'Write one invalid example and one valid refund. Decide which should reach storage.',
  'Trace the trip from entries to bytes, bytes to a file and back. Check each failure separately.',
  'A regression test should expose a known mistake. Try a value exactly on the boundary.',
  'Underline the values in a sample insert. Bind those separately from the SQL text.',
  'Choose who sends the summary and who closes the result channel. Draw the sequence.',
  'Start with an in-memory GET. Inspect status, headers and body before trying another method.',
  'Trace two different users. Check the identity before looking up records. Never log a token.',
  'List what compilation needs and what the finished executable needs at runtime. Keep them in separate build stages.',
  'Run go test and go vet locally. Put setup ahead of those steps in the workflow.',
  'Trace one request through the wrapper. Count the call, record only permitted details and forward it once.',
]
// Which quick-reference page helps with each reading topic.
const refs = {}
for (const [sheet, topics] of Object.entries({
  types: 'start values',
  flow: 'functions choices loops',
  math: 'arithmetic',
  slices: 'slices append copying',
  maps: 'maps lookup',
  strings: 'text',
  channels: 'channels coordination',
  interfaces: 'interfaces generic',
  files: 'json http',
  testing: 'testing',
  more: 'pointers structs errors io',
}))
  for (const t of topics.split(' ')) refs[t] = 'cheat-' + sheet

function library() {
  const entries = Object.fromEntries(
    chapters.map((c) => [c.id, { ...c, group: 'Basics' }]),
  )
  for (const s of sheets) entries[s.id] = { ...s, group: 'Cheatsheet' }
  for (const q of questions) entries[q.id] = { ...q, group: 'Interview' }
  for (const b of bugs) entries[b.id] = { ...b, group: 'Spot the bug' }
  for (const l of lessons) {
    const help = guide(l)
    entries[l.id] = {
      id: l.id,
      title: l.name,
      group: 'Lessons',
      topics: routes[l.id],
      task: l.goal,
      signature: l.signature,
      program: program(l.id),
      output: examples[l.id][4],
      intro: l.concept,
      steps: [
        firstSteps[l.id] || help.plan,
        ...(l.id === 'lostwrites'
          ? ['Open LAB.md beside main.go for an optional guided race check.']
          : []),
        ...(firstSteps[l.id] ? [help.plan] : []),
        help.syntax,
        examples[l.id][5],
      ],
      question: help.edge,
      answer: help.explain,
      related: prerequisites(l.id).map((x) => x.id),
      refs: [...new Set(routes[l.id].map((t) => refs[t]).filter(Boolean))],
      // The 18th lesson closes the beginner stretch.
      recap: l === lessons[17],
    }
  }
  for (const p of [...catalog, ...ledger, ...tickets]) {
    const i = p.chapter - 1
    const [topics, plan, question] = p.chapter
      ? [
          ledgerTopics[i],
          ledgerSteps[i],
          i === 0
            ? 'How much remains after spending 800 of 2500 cents?'
            : 'Which earlier behavior needs to keep working after this chapter?',
        ]
      : projects[p.id]
    entries[p.id] = {
      id: p.id,
      group: 'Projects',
      title: p.title,
      topics: topics.split(' '),
      task: p.task,
      steps: [
        plan,
        'Open ' +
          (p.file || p.sources.join(' and ')) +
          ' and find the part you need to write. Read ' +
          p.test +
          ' to see what the tests expect.',
        'Save your changes. Run go test -v ./... in the project folder. Start with the first failing example.',
      ],
      question,
      related: p.requires || [],
    }
  }
  return entries
}
function html(id = 'start', token = randomBytes(16).toString('hex')) {
  const entries = library()
  const source = JSON.stringify(entries).replaceAll('<', '\\u003c')
  const target = JSON.stringify(Object.hasOwn(entries, id) ? id : 'start')
  return require('./book-view').page(token, source, target)
}
module.exports = { library, html }
if (require.main === module) {
  require('node:fs').mkdirSync(
    require('node:path').resolve(__dirname, '../../../dist'),
    { recursive: true },
  )
  require('node:fs').writeFileSync(
    require('node:path').resolve(__dirname, '../../../dist/Go-Guide.html'),
    html('start', 'go-guide-static'),
  )
}
