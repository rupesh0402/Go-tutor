// Each example is a complete program. The tests run it with the local Go toolchain.
const chapters = []
function chapter(
  id,
  title,
  intro,
  body,
  output,
  steps,
  calls,
  trap,
  question,
  answer,
  decl = '',
  imports = 'fmt',
) {
  const header = imports
    .split(' ')
    .map((p) => 'import "' + p + '"')
    .join('\n')
  const program = [
    'package main',
    header,
    decl,
    'func main() {\n' +
      body
        .split('\n')
        .map((line) => '    ' + line)
        .join('\n') +
      '\n}',
  ]
    .filter(Boolean)
    .join('\n\n')
  chapters.push({
    id,
    title,
    intro,
    program,
    output,
    steps,
    calls,
    trap,
    question,
    answer,
  })
}
chapter(
  'start',
  'Your first Go file',
  'A program is a list of instructions. A file called main.go is plain text. Start by typing the four parts below. Read them from top to bottom. In a fresh folder you can save the file and type go run main.go in a terminal. The terminal is the window where you type commands.',
  'fmt.Println("Hi", "Mira")',
  'Hi Mira',
  [
    'package main says this file belongs to a program you can run. A package groups related Go files.',
    'import "fmt" makes the standard formatting package available. The quotes here identify the package path.',
    'func main() marks where this program starts. The braces enclose the work. An empty pair of parentheses means the caller supplies no inputs.',
    'fmt.Println calls the Println function from fmt. Its two inputs are text. It places a space between them and ends the line.',
  ],
  [
    ['// a note', 'Everything after // on that line is a comment for people.'],
    ['fmt.Print("A")', 'Write text and stay on the same line.'],
    ['fmt.Println("A")', 'Write a line ending too.'],
    [
      'go run main.go',
      'Compile and run this file. Type the command in the terminal.',
    ],
  ],
  'Put the opening brace on the same line as main(). Go usually supplies the semicolons at line endings. In course exercises that ask for just a function, the tests call it for you.',
  'What would you change to greet someone called Sam?',
  'Replace only "Mira" with "Sam". Keep the quotes. A bare Sam would refer to a name in your program.',
)
chapter(
  'values',
  'Values, names and types',
  'A value is one piece of information. A type tells Go what kind it is and what operations make sense. A variable gives you a name for a place to store a value. Read var seats int as “reserve a variable called seats that holds a whole number.”',
  'var seats int\nname := "Asha"\nseats = 2\nseats++\nfmt.Println(name, seats, seats > 0)',
  'Asha 3 true',
  [
    'seats starts at 0. Go supplies a starting value called the zero value when you omit an initializer.',
    'The quotes make "Asha" a string. The short declaration := creates name and lets Go infer string from that first value.',
    'The assignment = replaces the value in seats. The statement seats++ adds one. The comparison seats > 0 produces a bool.',
  ],
  [
    ['var n int', 'Whole numbers such as −2, 0 and 7. Starts at 0.'],
    [
      'var price float64',
      'Approximate fractional numbers such as 2.5. Starts at 0.',
    ],
    ['var ready bool', 'Only true or false. Starts at false.'],
    [
      'var city string',
      'Text in double quotes. Starts at the empty string "".',
    ],
    ['var age int = 20', 'Declare a type and initialize it in one line.'],
    ['const limit = 10', 'Name a fixed value. You cannot reassign it.'],
    [
      'fmt.Printf("%T", seats)',
      'Print the type of seats. %v prints its value.',
    ],
  ],
  'Inside a function, use := to introduce at least one new name and = to change an existing one. A local variable must be used. At package scope use var or const.',
  'If seats starts at zero and you write seats += 4 twice, what is stored?',
  '8. Each += reads the current value, adds 4 and stores the result. The value stays an int.',
)
chapter(
  'functions',
  'Name, write and call a function',
  'Think of a function as a named task that can be repeated. Decide what it receives and what it gives back before writing the body. Here a walk costs two minutes per block, plus a fixed wait.',
  'minutes := travelTime(3, 5)\nfmt.Println(minutes)',
  '11',
  [
    'func begins a declaration. travelTime is a name you choose. Start with a letter, use a meaningful verb or noun, and join words in mixed case. Go also allows _ and digits after the first character. Spaces and keywords such as for are invalid.',
    'Inside the parentheses, blocks and wait are parameters. Both have type int. You could write blocks int, wait int instead. The last int after ) describes the result.',
    'When main calls travelTime(3, 5), Go gives blocks the value 3 and wait the value 5. These supplied values are called arguments.',
    'The body computes 3 × 2 + 5. return ends the call and gives 11 back to main. Only Println puts it on the screen.',
  ],
  [
    ['func greet(name string)', 'One text input, no result.'],
    [
      'func cost(price float64, qty int) float64',
      'Two different input types. Each name comes before its type.',
    ],
    [
      'func first() (int, bool)',
      'No inputs and two results. Capture them with n, ok := first().',
    ],
    [
      'travelTime(2, 1)',
      'Call an existing function. Leave out func and the type names.',
    ],
    [
      'TravelTime',
      'An uppercase initial exports a package-level name so other packages can use it.',
    ],
  ],
  'In an exercise the tests depend on the exact function name, capitalization, parameter types and result types. Parameter names can change. A function with results must return them on every path that reaches the end.',
  'What would travelTime(5, 3) return? Does switching the arguments matter?',
  '13. Go matches by position. Five blocks take ten minutes and the wait adds three.',
  'func travelTime(blocks, wait int) int {\n    return blocks*2 + wait\n}',
)
chapter(
  'arithmetic',
  'Arithmetic and conversions',
  'Choose the type before doing the calculation. With two integer operands division drops the fractional part toward zero. Convert an operand to float64 first when you want a fraction.',
  'pieces, boxes := 7, 2\nfmt.Println(pieces/boxes, pieces%boxes)\nfmt.Println(float64(pieces)/float64(boxes))',
  '3 1\n3.5',
  [
    '7 divided into two whole groups gives 3 per group and 1 left over.',
    'float64(pieces) produces a new value. The variable pieces still holds an int.',
    'Both converted operands are floating-point numbers, so the last division keeps the half.',
  ],
  [
    [
      'a + b, a - b',
      'Add or subtract compatible numbers. + also joins strings.',
    ],
    [
      'a * b, a / b',
      'Multiply or divide. Check for zero before dividing integers.',
    ],
    [
      'a % b',
      'Integer remainder. A negative dividend can give a negative remainder.',
    ],
    ['int(x)', 'Drop the fraction of an in-range floating-point value.'],
    [
      'strconv.Atoi("42")',
      'Parse numeric text into an int and an error. Check the error.',
    ],
  ],
  'float64(pieces / boxes) converts 3 after the half has already been lost. For exact currency totals store whole cents when possible.',
  'What are -7 / 2 and -7 % 2?',
  '−3 and −1. You can check that (−3 × 2) + (−1) equals −7.',
)
chapter(
  'choices',
  'Decisions with if and switch',
  'A comparison produces a boolean, either true or false. An if tests one condition. A switch lets you write several alternatives without repeating the same comparison.',
  'tickets := 2\nif tickets > 0 {\n    fmt.Println("open")\n}\nswitch tickets {\ncase 1:\n    fmt.Println("last seat")\ndefault:\n    fmt.Println("group seats")\n}',
  'open\ngroup seats',
  [
    'The comparison 2 > 0 is true, so the first block runs.',
    'The switch looks for a case equal to 2. There is no matching case, so default runs.',
    'A matching Go case normally ends the switch automatically.',
  ],
  [
    ['x == y, x != y', 'Test equality or inequality. A single = assigns.'],
    [
      'x >= low && x <= high',
      'Both comparisons must hold. && skips the second if the first fails.',
    ],
    ['a || b', 'At least one condition must hold.'],
    ['!ready', 'Reverse a boolean.'],
    ['} else {', 'Run this block when the preceding condition was false.'],
  ],
  'Check the exact boundary. Think about whether zero belongs on the accepted side. The sample above still prints group seats for zero. That is a missing case.',
  'How could you give zero its own message?',
  'Add case 0 followed by a colon and fmt.Println("sold out") before case 1. Then test 0, 1 and 2.',
)
chapter(
  'loops',
  'Loops and range',
  'A loop repeats a block. First decide what changes each time and when to stop. A list of values can be visited one at a time with range.',
  'total := 0\nprices := []int{4, 7}\nfor i, price := range prices {\n    total += price\n    fmt.Println(i, price, total)\n}',
  '0 4 4\n1 7 11',
  [
    'The list has two elements, stored at positions 0 and 1. Indexing starts at zero.',
    'The first iteration gives i = 0 and price = 4. total changes from 0 to 4.',
    'Next i = 1 and price = 7. total becomes 11. An empty list would skip the body entirely.',
  ],
  [
    [
      'for i := 0; i < 3; i++ { … }',
      'Initialize once, check before each pass, then increment. Visits 0, 1, 2.',
    ],
    [
      'for _, word := range words { … }',
      'Ignore the index with _. word holds one value from the slice words.',
    ],
    [
      'for i := range xs { … }',
      'Read the index only. Use xs[i] to update an element.',
    ],
    ['break / continue', 'Leave the loop or skip to its next iteration.'],
  ],
  'Use a singular name for the item. In for _, words := range words the new words hides the whole list inside the loop. A range value is a copy.',
  'How would you count items instead of adding prices?',
  'Increase a counter by one for each item. If you only need the count of the entire slice, use len(prices).',
)
chapter(
  'slices',
  'Arrays, slices and storage',
  'An array has a fixed number of elements. A slice describes a view into an array. It records where the view begins, how many elements you can access now (length), and how far it can grow in that storage (capacity).',
  'a := [3]int{5, 8, 9}\ns := a[1:]\ns[0] = 2\nfmt.Println(a, s, len(s), cap(s))',
  '[5 2 9] [2 9] 2 2',
  [
    'a has three slots. The first holds 5 at index 0. Its type includes the size, [3]int.',
    'a[1:] starts at slot 1 and extends to the end. Its type is []int. Its first element is a[1].',
    'Writing s[0] also changes a[1] because both names reach the same slot.',
  ],
  [
    [
      'var xs []int',
      'A nil slice. Both len and cap are 0. You can append to it.',
    ],
    [
      'xs := []int{3, 6}',
      'Two existing elements. Read the last as xs[len(xs)-1] when nonempty.',
    ],
    [
      'make([]int, 3)',
      'Three existing zeros. You may assign xs[0] through xs[2].',
    ],
    [
      'make([]int, 0, 3)',
      'Reserve three slots and start with length zero. Append before indexing.',
    ],
    ['xs[1:3]', 'Include position 1 and stop before 3. Bounds must be valid.'],
  ],
  'Having room for more elements does not make them addressable by index today. Reading xs[0] from a zero-length slice panics.',
  'A list must contain exactly four results at known positions. How do you initialize it?',
  'Use make([]int, 4) and assign results by index. To collect an unknown number of matches, start with length zero and append.',
)
chapter(
  'append',
  'How append grows a slice',
  'append is a built-in function. You call it as append(slice, values...) without an import. The first input is a slice. The following values must fit its element type. The result is an updated slice. Store that result every time.',
  'var bag []string\nbag = append(bag, "tea")\nmore := []string{"lime", "mint"}\nbag = append(bag, more...)\nfmt.Println(bag, len(bag))',
  '[tea lime mint] 3',
  [
    'var bag []string starts with no storage and length 0. A nil slice is a valid first argument to append.',
    'append(bag, "tea") supplies storage for the new element and returns a slice of length 1. The assignment saves that new view in bag.',
    'The three dots after more unpack its elements. This call has the same effect as append(bag, "lime", "mint").',
    'If there is enough capacity, append can reuse the underlying array. Otherwise it allocates a larger array and copies the existing elements. The exact growth size is not guaranteed.',
  ],
  [
    ['xs = append(xs, 7)', 'Add one int to an []int.'],
    ['xs = append(xs, 8, 9)', 'Add several values in order.'],
    [
      'xs = append(xs, ys...)',
      'Add the elements of another []int. Without ... you would supply a whole slice as one element.',
    ],
    ['len(xs) / cap(xs)', 'Inspect current size and available capacity.'],
    ['make([]int, 0, n)', 'Reserve room when you know an upper bound.'],
  ],
  'Avoid xs.append(7). Only methods use a receiver that way. Starting with make([]int, 2) and appending 7 yields [0 0 7]. The first two slots already exist.',
  'What would bag contain if you replaced the second append with bag = more?',
  'Only lime and mint. Assignment replaces the previous slice view. It does not combine the two lists.',
)
chapter(
  'copying',
  'Keep a copy independent',
  'Assigning an array copies its elements. Assigning a slice copies its description, so both slices can still reach the same underlying array. Choose whether callers should see each other’s writes.',
  'a := []int{4, 6}\nb := a\nc := make([]int, len(a))\nn := copy(c, a)\nb[0] = 9\nfmt.Println(a, b, c, n)',
  '[9 6] [9 6] [4 6] 2',
  [
    'b and a describe the same two slots.',
    'make creates separate storage for c. copy writes two elements into it and returns the number copied.',
    'Changing b updates a. The independent values in c stay at 4 and 6.',
  ],
  [
    [
      'copy(dst, src)',
      'Copies as many elements as fit in both lengths. Returns an int.',
    ],
    [
      'slices.Clone(a)',
      'Make a shallow copy, preserving nil. Import "slices".',
    ],
    [
      'append([]int{}, a...)',
      'Copy the elements into a fresh empty slice. A nil input yields a non-nil empty slice.',
    ],
    [
      'slices.Reverse(c)',
      'Reverse a slice in place. Clone first to protect the caller.',
    ],
  ],
  'copy into a slice of length zero transfers zero elements even if capacity is large. A shallow copy still shares any objects referenced by the copied elements.',
  'How could you test that a returned slice is independent?',
  'Save an original value, change an element of the returned slice and check the input stayed unchanged. Check for an empty slice before indexing.',
)
chapter(
  'text',
  'Strings, bytes and runes',
  'A string holds an immutable sequence of bytes. A byte is an unsigned 8-bit number. A rune is an integer representing a Unicode code point. A code point may need several bytes in UTF-8.',
  's := "A界"\nfmt.Println(len(s), len([]rune(s)))\nfor i, r := range s {\n    fmt.Println(i, string(r))\n}',
  '4 2\n0 A\n1 界',
  [
    'A uses one byte. 界 uses three. len(s) counts four bytes.',
    'Converting to []rune gives a slice of two code points. Some displayed characters contain multiple code points.',
    'range decodes each rune and gives the byte position where it starts. The second rune starts at byte 1.',
  ],
  [
    [
      '"A" and \'A\'',
      'Double quotes make a string. Single quotes denote a rune constant.',
    ],
    ['s[0]', 'Read the first byte if the string is nonempty.'],
    [
      'utf8.RuneCountInString(s)',
      'Count runes directly. Import "unicode/utf8".',
    ],
    ['strings.Fields(s)', 'Split on whitespace and return []string.'],
    [
      'strings.Join(words, " ")',
      'Create one string with spaces between elements.',
    ],
    ['strings.ToLower(s)', 'Return a lowercase string. Keep its result.'],
  ],
  'A byte slice of text can split a UTF-8 sequence. To take the first few code points, first convert to []rune and check the length.',
  'What starting byte positions would range report for "界A"?',
  '0 and 3. The first rune now occupies the first three bytes.',
)
chapter(
  'maps',
  'Initialize and use a map',
  'A map stores pairs. Use one value, the key, to look up another value. In map[string]int each key is a string such as "tea" and its value is an integer such as 2. Unlike a slice, you pick a key instead of a numbered position.',
  'stock := make(map[string]int)\nstock["tea"] = 2\nstock["tea"]++\nstock["rice"] += 4\nfmt.Println(stock["tea"], stock["rice"], stock["milk"], len(stock))',
  '3 4 0 2',
  [
    'make(map[string]int) creates an empty, writable map. It takes the type in parentheses. The short declaration := gives that map the name stock.',
    'stock["tea"] = 2 stores the pair tea → 2. Writing the same key updates its one existing entry.',
    'stock["tea"]++ reads 2, adds one and writes 3. For rice the missing value reads as 0, so += 4 stores 4.',
    'Reading milk returns 0 without inserting it. len(stock) still counts only two keys.',
  ],
  [
    [
      'var m map[string]int',
      'Declares a nil map. Reading is allowed. Writing to it panics until you initialize it.',
    ],
    [
      'm := make(map[string]int)',
      'Create an empty map you can write to. Use m = make(map[string]int) if m already exists.',
    ],
    [
      'm := map[string]int{}',
      'Another writable empty map. The braces hold initial entries.',
    ],
    [
      'm := map[string]int{"tea": 2}',
      'Start with one pair. The key goes before the colon.',
    ],
    [
      'v, ok := m["tea"]',
      'Get a value and a boolean telling you whether the key exists.',
    ],
    [
      'delete(m, "tea") / clear(m)',
      'Remove one key or all keys. Both tolerate missing entries.',
    ],
    [
      'for k, v := range m { … }',
      'Visit key and value pairs. Iteration order is unspecified.',
    ],
  ],
  'Why did var ans []int work in your last exercise? append can allocate storage and returns a new slice. A map entry assignment cannot initialize a nil map. Create the map once before the loop. Recreating it inside loses earlier entries.',
  'Start with an empty map. Increase the count for "go", then "up", then "go". How many keys and what counts?',
  'Two keys. The first visit to go reads zero and stores one. Up gets one. The second visit to go reads one and stores two. Use a singular loop variable such as word for the current item in words.',
)
chapter(
  'lookup',
  'Missing keys and multiple results',
  'Zero can mean either “recorded zero” or “no record.” A lookup can supply a second result so you can distinguish those cases. A function can also return two values together.',
  'scores := map[string]int{"Mia": 0}\nn, ok := scores["Mia"]\nfmt.Println(n, ok)\nn, ok = scores["Leo"]\nfmt.Println(n, ok)',
  '0 true\n0 false',
  [
    'The map starts with one existing key and a stored zero.',
    'The two names on the left capture the int and bool from the lookup. ok is a conventional name you choose.',
    'The second lookup reuses both variables with =. Leo is absent, so ok becomes false.',
  ],
  [
    ['n := m[key]', 'Use one result if missing and zero mean the same thing.'],
    ['_, ok := m[key]', 'Ignore the value and test membership.'],
    [
      'func read() (int, bool)',
      'Declare a function with two results. Parentheses group the result types.',
    ],
    ['return n, ok', 'Return both values in the declared order.'],
  ],
  'You cannot return a second boolean simply by writing return m[key] in an (int, bool) function. Bind both results first.',
  'If you assign scores["Leo"] = 0, what changes?',
  'The number stays zero. The second result becomes true, and len(scores) becomes 2.',
)
chapter(
  'pointers',
  'Pointers and nil',
  'A pointer stores the location of a value. Use one when a function needs to change the caller’s original variable. In a type, *int means a pointer to an int. In an expression, *p follows that pointer to the int.',
  'level := 4\np := &level\nsetLevel(p, 8)\nfmt.Println(level, *p)\nsetLevel(nil, 1)',
  '8 8',
  [
    'level contains 4. The & operator produces its address.',
    'setLevel receives a copy of that address. *p = n stores 8 in the original location.',
    'nil means the pointer points nowhere. The guard skips the write on the last call.',
  ],
  [
    ['var p *int', 'Starts as nil.'],
    ['p := &x', 'Take the address of an existing variable.'],
    ['p := new(int)', 'Allocate a zero int and get its address.'],
    ['if p != nil { … }', 'Check for a valid pointer before following it.'],
  ],
  'Setting p to a different address only changes your local pointer. To change the number at the current address, assign to *p.',
  'What changes if setLevel takes an int and assigns n to that local parameter?',
  'The caller’s level stays at 4. The assignment changes a copy of the number.',
  'func setLevel(p *int, n int) {\n    if p != nil {\n        *p = n\n    }\n}',
)
chapter(
  'structs',
  'Structs, fields and methods',
  'A struct groups related values under one type name. Each field has a name and a type. A method is a function attached to a type through a receiver. A receiver tells the method which value to work on.',
  'b := Box{Label: "pens"}\nb.Add(3)\nfmt.Println(b.Label, b.Size())',
  'pens 3',
  [
    'type Box struct defines a new type. Writing Box{Label: "pens"} creates a value with Label set and N starting at zero.',
    'In func (b *Box) Add(n int), the part before Add is the receiver. It points to the original box, so changing b.N changes that box. Go takes the address of b for this call.',
    'Size reads a copy of the box. The parentheses call the method. The field b.Label is read directly.',
  ],
  [
    ['var b Box', 'Create a Box with an empty Label and N equal to zero.'],
    ['b.N = 4', 'Update a field.'],
    ['b.Size()', 'Call a method on one value.'],
    ['len(xs)', 'Call a built-in function with an argument.'],
    ['fmt.Println(b)', 'Call an exported function in a package.'],
  ],
  'A method with a value receiver changes only its copy of ordinary fields. Use a pointer receiver when the method must update the original.',
  'What would b.Size() give if Add had a Box receiver instead of *Box?',
  'Zero. Add would update the N field of its own copy.',
  'type Box struct {\n    Label string\n    N int\n}\n\nfunc (b *Box) Add(n int) { b.N += n }\nfunc (b Box) Size() int { return b.N }',
)
chapter(
  'errors',
  'Errors and validation',
  'An error is a value a function returns to describe a failure. A nil error conventionally means success. Before using a result, ask whether the operation succeeded.',
  'for _, s := range []string{"8", "cat"} {\n    n, err := strconv.Atoi(s)\n    if err != nil {\n        fmt.Println("expected a number")\n        continue\n    }\n    fmt.Println(n + 1)\n}',
  '9\nexpected a number',
  [
    'Atoi attempts to parse a decimal integer. For "8" it returns 8 and nil.',
    'For "cat" it gives an error. The branch explains why the input cannot be used.',
    'continue skips the rest of that iteration. An ordinary function can return an error to its caller instead.',
  ],
  [
    [
      'errors.New("missing name")',
      'Create an error with a fixed message. Import "errors".',
    ],
    ['fmt.Errorf("read: %w", err)', 'Add context and keep the original cause.'],
    ['errors.Is(err, target)', 'Check for a specific cause through wrapping.'],
    [
      'return "", err',
      'Supply the zero string and the error when the signature expects (string, error).',
    ],
  ],
  'Validate the length of args before reading args[0]. A missing first argument and an empty first string are two different inputs.',
  'If the text is "0", is a result of zero a failure?',
  'No. The number zero is valid. Check err to distinguish it from a parse failure.',
  '',
  'fmt strconv',
)
chapter(
  'interfaces',
  'Interfaces and behavior',
  'An interface names the methods a value must provide. It lets a function accept several concrete types that do the same job. You satisfy an interface by implementing its methods with the right signatures.',
  'var item Named = Pet("Pip")\nfmt.Println(item.Name())\nvalue, ok := item.(Pet)\nfmt.Println(value, ok)',
  'Pip\nPip true',
  [
    'Pet is a new type whose underlying representation is a string. Its Name method returns a string.',
    'The variable item holds the concrete type Pet and a value of that type. The interface exposes Name.',
    'The type assertion checks whether the stored concrete type is Pet. The boolean reports success.',
  ],
  [
    [
      'var x any',
      'An interface that can hold a value of any type. Its zero value is nil.',
    ],
    ['v, ok := x.(string)', 'Test for a concrete string safely.'],
    [
      'type Reader interface { Read() int }',
      'Describe the method a caller needs.',
    ],
    ['var _ Named = Pet("")', 'Ask the compiler to verify the method set.'],
  ],
  'An interface holding a typed nil pointer still has a concrete type. Return nil directly when an error really means success.',
  'Could a second type with Name() string be assigned to item?',
  'Yes. There is no implements declaration. The method signature is what matters.',
  'type Named interface { Name() string }\ntype Pet string\n\nfunc (p Pet) Name() string { return string(p) }',
)
chapter(
  'channels',
  'Goroutines and channels',
  'A goroutine is work Go can run concurrently with other work. A channel carries values of a chosen type between goroutines. Decide who sends, who receives and how the receiver knows that work is finished.',
  'jobs := make(chan int, 2)\njobs <- 4\njobs <- 0\nclose(jobs)\nfor n := range jobs {\n    fmt.Println(n)\n}',
  '4\n0',
  [
    'The buffer has room for two integers. Both sends fit without waiting for a receiver.',
    'close says there will be no more sends. It leaves the two waiting values in the buffer.',
    'range receives the 4 and the 0, then stops because the channel is closed and drained. Zero is real data.',
  ],
  [
    [
      'var ch chan int',
      'Uninitialized. Sends and receives block indefinitely.',
    ],
    ['make(chan int)', 'No buffer. Each send needs a matching receive.'],
    [
      'go work()',
      'Start work in a new goroutine. Arrange to wait before main exits.',
    ],
    ['v, ok := <-ch', 'ok is false once closed and empty.'],
    ['<-chan int / chan<- int', 'Receive-only and send-only parameter types.'],
    [
      'select { … }',
      'Wait for a communication that can proceed. A default case prevents waiting.',
    ],
  ],
  'A third send before the loop would block this single goroutine. Never send after close. Let the owner close after every sender finishes.',
  'What happens if you omit close in this example?',
  'The range loop prints both values and waits for a third. There is no sender left, so the program cannot finish.',
)
chapter(
  'coordination',
  'Wait for work and protect shared state',
  'A goroutine can still be running when its caller continues. A WaitGroup tracks unfinished tasks. A Mutex lets only one goroutine at a time enter the code that updates a shared value.',
  'var wg sync.WaitGroup\nvar mu sync.Mutex\ntotal := 0\nfor i := 0; i < 2; i++ {\n    wg.Add(1)\n    go func() {\n        defer wg.Done()\n        mu.Lock()\n        total++\n        mu.Unlock()\n    }()\n}\nwg.Wait()\nfmt.Println(total)',
  '2',
  [
    'The zero values of WaitGroup and Mutex are ready to use. Add registers a task before it starts.',
    'go func() { … }() defines and calls an unnamed function concurrently. defer schedules Done for when it exits.',
    'The lock protects the read and write in total++. Wait lets the caller read the finished total.',
  ],
  [
    ['wg.Add(1) / wg.Done()', 'Register one task and mark it finished.'],
    ['wg.Wait()', 'Wait for the counter to reach zero.'],
    [
      'mu.Lock() / mu.Unlock()',
      'Use the same mutex for every concurrent access to the protected value.',
    ],
    [
      'ctx.Done()',
      'A cancellation channel. A blocked worker can select between work and cancellation.',
    ],
  ],
  'Waiting for completion alone does not prevent two workers from changing total at the same time. Never copy a lock after use.',
  'Do you know which worker runs first?',
  'No. The total is predictable because each update is protected. The order of the updates is unspecified.',
  '',
  'fmt sync',
)
chapter(
  'io',
  'Input, output and formatting',
  'A command-line program receives text, turns it into values and prints a result. Keep those tasks separate so you can test a calculation without typing into a terminal.',
  'input := strings.NewReader("Ada 3")\nvar name string\nvar count int\nn, err := fmt.Fscan(input, &name, &count)\nif err != nil {\n    fmt.Println("invalid input")\n    return\n}\nline := fmt.Sprintf("%s has %d books", name, count)\nfmt.Println(n, line)',
  '2 Ada has 3 books',
  [
    'NewReader gives us an input stream containing two words. No keyboard input is needed.',
    'Fscan receives addresses so it can store the text and number in the caller’s variables. n is the number of items read.',
    'Sprintf creates a string. Println writes it to the screen.',
  ],
  [
    [
      'fmt.Scan(&n)',
      'Read into a variable from standard input. Check the returned count and error.',
    ],
    [
      'fmt.Sprintf("%s %d", name, n)',
      'Insert text for %s and an integer for %d. Use %.2f for two decimal places.',
    ],
    [
      'fmt.Fprintln(w, value)',
      'Write a line to an io.Writer. Check its error.',
    ],
    ['os.Args[1:]', 'Read command-line arguments after the program name.'],
    [
      'defer f.Close()',
      'After a successful open, schedule a close when the function exits.',
    ],
  ],
  'A scan can fail at the end of input. Check the error inside a loop so you can stop instead of using an old value.',
  'How many values can be read from "Ada" alone here?',
  'One. The integer is missing. The program takes the invalid input branch.',
  '',
  'fmt strings',
)
chapter(
  'testing',
  'Write and read a test',
  'A test asks a small question with a known answer. Choose an input, calculate the expected value by hand and compare it to the function’s result. A failing test should tell you which input failed.',
  'for _, n := range []int{2, 3, 4} {\n    got := enough(n)\n    fmt.Println(n, got)\n}',
  '2 false\n3 true\n4 true',
  [
    'Here the rule is “at least three.” The boundary is 3. Check below it, on it and above it.',
    'The example prints what the function actually returned. In a test, put the expected values in a table and compare them with got.',
    'Create a file ending in _test.go, use the same package and import "testing". A test named TestEnough receives t *testing.T.',
  ],
  [
    [
      'func TestEnough(t *testing.T) { … }',
      'Go discovers this function in a test file.',
    ],
    [
      'if !enough(3) { t.Error("3 should pass") }',
      'Report a failure and continue.',
    ],
    [
      't.Fatalf("got %v, want %v", got, want)',
      'Report the values and stop this test.',
    ],
    [
      'go test -v',
      'Run the tests in this package. Use go test ./... for its module tree.',
    ],
    [
      'go test -race',
      'Check executed code for data races on a supported toolchain.',
    ],
  ],
  'Expected values should come from the task. Repeating the implementation inside the test can repeat the same bug.',
  'Which input exposes a mistaken n > 3 comparison?',
  '3. Both versions agree at 2 and 4. A boundary test catches the difference.',
  'func enough(n int) bool { return n >= 3 }',
)
chapter(
  'json',
  'JSON and saved data',
  'JSON is text that can represent values. Encoding turns a Go value into bytes. Decoding reconstructs a Go value. Decide which fields must survive before choosing a file format.',
  'data, err := json.Marshal(map[string]int{"pens": 3})\nif err != nil { panic(err) }\nvar counts map[string]int\nif err := json.Unmarshal(data, &counts); err != nil { panic(err) }\nfmt.Println(string(data), counts["pens"])',
  '{"pens":3} 3',
  [
    'Marshal returns bytes and an error. Convert the bytes to a string only to display them.',
    'Unmarshal receives &counts so it can initialize the map and fill its entries.',
    'A JSON object can populate a nil map. An ordinary direct map assignment still needs a writable map.',
  ],
  [
    [
      'json.Marshal(v)',
      'Encode a value as []byte. Export struct fields with uppercase names.',
    ],
    ['json.Unmarshal(data, &v)', 'Decode into the address of a variable.'],
    [
      'os.WriteFile(path, data, 0600)',
      'Write bytes. Can overwrite a file, so practice in a disposable directory.',
    ],
    [
      'os.ReadFile(path)',
      'Return the bytes and an error. Always check the error before decoding.',
    ],
  ],
  'The short demo stops on impossible sample errors. In reusable functions return errors to the caller. A missing file, an empty file and an empty JSON object are different cases.',
  'What happens to a lowercase field in a struct passed to Marshal?',
  'It is unexported and the default JSON encoder skips it.',
  '',
  'fmt encoding/json',
)
chapter(
  'http',
  'Requests and responses',
  'An HTTP handler is a function that reads a request and writes a response. You can test it entirely in memory. No running server or internet connection is needed for this example.',
  'r := httptest.NewRequest("GET", "/books", nil)\nw := httptest.NewRecorder()\nbooks(w, r)\nfmt.Println(w.Code, w.Body.String())',
  '200 available',
  [
    'NewRequest describes a GET request for /books. The nil argument means no request body.',
    'The recorder collects headers, status and body. Passing it to books calls your handler directly.',
    'The handler sets its content type before writing the text. The first successful write supplies status 200 by default.',
  ],
  [
    ['r.Method / r.URL.Path', 'Read the verb and path.'],
    [
      'w.Header().Set(key, value)',
      'Set a response header before the first write.',
    ],
    [
      'w.WriteHeader(405)',
      'Choose a status before writing the body. Return after an error response.',
    ],
    [
      'json.NewEncoder(w).Encode(v)',
      'Write JSON to a response writer. Inspect the returned error.',
    ],
    [
      'r.Context()',
      'Get the request lifetime for work that should stop when cancelled.',
    ],
  ],
  'A status code is part of the output. Test a rejected method as well as the happy path. Do not write a success response after an error.',
  'How would you inspect the body without sending a real request?',
  'Read w.Body.String() after calling the handler on the recorder.',
  'func books(w http.ResponseWriter, r *http.Request) {\n    w.Header().Set("Content-Type", "text/plain")\n    fmt.Fprint(w, "available")\n}',
  'fmt net/http net/http/httptest',
)
chapter(
  'database',
  'Queries and separate arguments',
  'A database table has rows and named columns. When selecting or inserting a value, keep the SQL statement and its data separate. The database driver binds the arguments to placeholders.',
  'query := "SELECT name FROM books WHERE id = ?"\nargs := []any{7}\nfmt.Println(query)\nfmt.Println(args[0])',
  'SELECT name FROM books WHERE id = ?\n7',
  [
    'The question mark marks a value position for a driver using this placeholder style.',
    'The slice holds one argument, an integer. Its element type any permits values of different types.',
    'The demo prints the two parts. A real call supplies the argument list separately, with args... to unpack the slice.',
  ],
  [
    [
      'db.QueryRow(query, args...).Scan(&name)',
      'Read one row into a variable and check the returned error.',
    ],
    ['db.Exec(query, args...)', 'Run a change and check for failure.'],
    ['tx.Commit()', 'Finish a transaction and check the result.'],
    ['tx.Rollback()', 'Abandon a transaction that has not committed.'],
  ],
  'Do not join raw input into SQL. Use the placeholder syntax supported by your driver. A successful write call inside a transaction still needs a successful commit.',
  'If the book ID changes to 9, which part changes?',
  'Only the argument value. The query text stays the same.',
)
chapter(
  'generic',
  'Type parameters and callbacks',
  'A callback is a function supplied as a value. A type parameter lets a caller choose a type while keeping the relationship between inputs and results explicit.',
  'double := func(n int) int { return n * 2 }\nfmt.Println(apply(4, double))',
  '8',
  [
    'T is a placeholder for one type. The constraint any allows any type.',
    'Go infers int from 4 and the function double. The parameter f must accept that type and return the same type.',
    'Writing double passes the function itself. Writing f(v) calls it with 4.',
  ],
  [
    [
      'func(int) int',
      'The type of a function taking one int and returning an int.',
    ],
    ['[T any]', 'Declare a type parameter without additional restrictions.'],
    [
      '[T comparable]',
      'Allow values usable with == and !=, including as map keys.',
    ],
    ['make([]T, n)', 'Create a slice with n elements of the chosen type.'],
  ],
  'A function value can be nil. Calling a nil function panics. Check your contract before accepting a missing callback.',
  'Would double(4) be a valid second argument here?',
  'No. double(4) is the number 8. apply expects a function that it can call.',
  'func apply[T any](v T, f func(T) T) T { return f(v) }',
)
module.exports = chapters
