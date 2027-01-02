// Prefer a concrete runtime or compiler diagnosis over the surrounding test failure.
const rules = [
  [
    /function main is undeclared|main function is undeclared|is not a main package|cannot run .*_test.go/i,
    'This file needs a different command',
    'go run starts an executable at func main(). Most course functions are called by tests.',
    'For a function exercise, open the lesson terminal and run go test -v. For an executable, check the package name and main function.',
  ],
  [
    /no Go files|stat .*\.go: no such file|cannot find main module|directory prefix .*does not contain main module/i,
    'Check the terminal folder',
    'The Go command reads files in the current folder. A terminal can stay in the previous exercise after you advance.',
    'Choose Terminal in the instructor. Compare the folder with the open file, save and retry the suggested command.',
  ],
  [
    /go: command not found|go is not recognized|spawn go ENOENT/i,
    'Go is unavailable here',
    'This terminal cannot find the compiler.',
    'Open Setup check in the instructor and verify go version in the same environment.',
  ],
  [
    /benchmark.*alloc|allocations?.*want|allocated too many/i,
    'Check allocation cost',
    'Correct results can still use excessive temporary storage.',
    'Run go test -bench . -benchmem on a benchmark. Compare allocations per operation before and after one change.',
  ],
  [
    /\w+\(.*\) got .*, want /,
    'Trace the failing input',
    'The test shows what your function returned after “got” and the expected result after “want”.',
    'Substitute these exact arguments in your code. Write down each intermediate value. Where does it first diverge?',
  ],

  [
    /Practice goal/,
    'Practice the required idea',
    'This exercise checks both the result and how you construct it.',
    'Follow the practice goal above, then check the same inputs again.',
  ],
  [
    /expected .*[{].*found newline|unexpected newline.*expected.*[{]|expected .*[{].*found .*;/,
    'Opening brace on the next line',
    'Go inserts a semicolon after a line ending in a name or closing parenthesis. Here that ends the header too soon.',
    'Put the opening brace on the header line. Keep else on the same line as the preceding closing brace.',
    'func twice(n int) int {\n    return n * 2\n}',
  ],
  [
    /divide by zero|division by zero/,
    'Division by zero',
    'An integer denominator became zero. The same restriction applies to remainder.',
    'Trace the divisor before the operation. Decide how your function should handle empty input or a zero divisor.',
  ],
  [
    /cannot assign to struct field .* in map|cannot take address of .*map index/,
    'Map entry is not addressable',
    'A map lookup returns a copy. Its fields cannot be updated directly through the lookup.',
    'Read the struct into a local variable, edit the copy and store it back under the same key.',
    'u := users[id]\nu.age++\nusers[id] = u',
  ],
  [
    /slice can only be compared to nil|cannot compare .*slice/,
    'Slice comparison',
    'The equality operator cannot compare the contents of two slices.',
    'Compare lengths and corresponding elements, or use slices.Equal for comparable elements.',
    'same := slices.Equal(a, b)',
  ],
  [
    /multiple-value .* in single-value context|assignment mismatch:/,
    'Check the number of results',
    'The expression supplies a different number of values from what the caller accepts.',
    'Read the function signature. Bind each result and handle the error before using the value.',
    'value, err := read()\nif err != nil { return err }',
  ],
  [
    /close of nil channel/,
    'Uninitialized channel',
    'Closing a nil channel panics. Declaring the channel alone leaves it nil.',
    'Trace initialization and ownership. Create the channel before use and let the sender close it once.',
  ],
  [
    /overflows |constant .* truncated to/,
    'Outside the type’s range',
    'The constant cannot be represented exactly in the target integer type.',
    'Check the sign, size and any fractional part. For example, a uint8 holds integers from 0 through 255.',
  ],
  [
    /non-declaration statement outside function body|expected declaration, found/,
    'Statement outside a function',
    'Package scope accepts declarations. Executable statements belong inside a function.',
    'Look for an early closing brace. Place calls and short declarations inside the function body.',
  ],
  [
    /(?:too many|not enough) arguments in call/,
    'Check the arguments',
    'The number of supplied arguments does not match the function parameters.',
    'Compare each argument to its parameter from left to right. Include the receiver only for a method expression.',
  ],
  [
    /mismatched types (?:int\d* and float\d+|float\d+ and int\d*)|invalid operation:.*int.*float64/,
    'Different numeric types',
    'Go does not automatically promote one typed numeric variable to the other type.',
    'Decide whether you need fractions. Convert the integer operand before the calculation to keep them.',
    'float64(quantity) * price',
  ],
  [
    /cannot assign to .*strings? are immutable|cannot assign to .*string index/i,
    'Strings are immutable',
    'Indexing a string reads a byte. Go does not let you overwrite that byte.',
    'For a code point edit, convert the text to a rune slice, edit the slice and convert it back to a string.',
  ],
  [
    /cannot assign to .*constant|cannot assign to .*neither addressable/,
    'Assignment to a constant',
    'A constant cannot receive a new value.',
    'Declare a variable with var or := if this value must change.',
  ],

  [
    /expected ['`]?package['`]?, found ['`]?EOF/i,
    'Missing package declaration',
    'EOF means end of file. Go reached the end of the saved file before finding a package declaration. It may be empty or contain only comments.',
    'Open the lesson’s main.go. Start with package main and save. Add func main() only for executable exercises. Use Open Lesson Terminal so Go reads the same file. Run go run main.go for Hello, Go! or go test -v for function exercises.',
    'package main\n\nfunc main() {}',
  ],
  [
    /DATA RACE/i,
    'Concurrent access',
    'Two goroutines accessed one location without synchronization. At least one access wrote to it.',
    'Compare the two stack traces. Protect every access with the same lock or transfer ownership.',
    'mu.Lock()\ntotal++\nmu.Unlock()',
  ],
  [
    /assignment to entry in nil map/,
    'Uninitialized map',
    'The zero value of a map permits reads but cannot accept writes.',
    'Allocate before assigning the first key.',
    'counts := make(map[string]int)',
  ],
  [
    /nil pointer|invalid memory address/,
    'Nil pointer',
    'A pointer operation tried to access an object that does not exist.',
    'Find the first frame in your file. Trace where that pointer was assigned and handle a missing value.',
    'if p == nil { return false }',
  ],
  [
    /index out of range|slice bounds out of range/,
    'Outside the slice',
    'An index or slice boundary exceeded the available range.',
    'Check the empty case first. The last valid element is one before the length.',
    'if len(s) > 0 { last := s[len(s)-1]; _ = last }',
  ],
  [
    /send on closed channel|close of closed channel/,
    'Channel already closed',
    'A send or second close occurred after the channel closed.',
    'Give one producer ownership of close. Wait for every sender before closing.',
    'wg.Wait()\nclose(out)',
  ],
  [
    /deadlock|test timed out|still blocked|goroutine leak/i,
    'Waiting for progress',
    'An operation is still waiting. A timeout alone cannot identify which goroutine caused it.',
    'Read each goroutine’s bracketed wait reason. Follow the first main.go line under it. Which sender, receiver, cancellation or Done call could unblock it?',
    'select { case out <- v: case <-ctx.Done(): }',
  ],
  [
    /context deadline exceeded|context canceled/,
    'Request stopped',
    'The deadline elapsed or a caller cancelled the operation.',
    'Check the caller’s deadline. Stop outstanding work and preserve the cause.',
    'if err := ctx.Err(); err != nil { return err }',
  ],
  [
    /interface conversion/,
    'Type assertion failed',
    'The dynamic value did not satisfy the requested type.',
    'Check the boolean result before using the asserted value.',
    's, ok := value.(string)',
  ],
  [
    /does not implement|missing method|wrong type for method/,
    'Interface mismatch',
    'The method set does not match the interface.',
    'Compare method signatures and check whether the receiver needs a pointer.',
    'var _ io.Reader = (*Reader)(nil)',
  ],
  [
    /imported and not used|declared and not used/,
    'Unused name',
    'Go rejects unused imports and local variables.',
    'Use the value in the implementation or remove the unnecessary declaration.',
    '_, err := read()',
  ],
  [
    /no new variables on left side/,
    'Repeated declaration',
    'The short declaration adds no names in this scope.',
    'Use assignment when every name already exists.',
    'total = next',
  ],
  [
    /undefined:|undeclared name/,
    'Unknown identifier',
    'Go cannot resolve the name in this scope.',
    'Check its spelling, declaration and package import.',
    'import "fmt"',
  ],
  [
    /missing return|return values/,
    'Return contract',
    'A path through the function fails to supply its declared results.',
    'Check every branch against the signature, including empty input.',
    'func valid(n int) bool { return n > 0 }',
  ],
  [
    /cannot use|mismatched types|invalid operation/,
    'Incompatible types',
    'The supplied value and the required type do not agree.',
    'Compare the compiler’s two types. Convert only where the conversion makes sense. Parse numeric text explicitly.',
    'n, err := strconv.Atoi("25")',
  ],
  [
    /syntax error|expected .*found|unexpected |missing import path/,
    'Syntax error',
    'The parser could not finish a declaration or expression.',
    'Check the first reported position and the preceding line for a missing delimiter.',
    'import "strings"',
  ],
  [
    /no required module|go.mod file not found/,
    'Module resolution',
    'The current Go module cannot resolve the import.',
    'Check the working directory and module path before changing dependencies.',
    'go env GOMOD',
  ],
  [
    /shares storage|snapshot\[0\]/,
    'Aliased storage',
    'Two slices still refer to the same array.',
    'Allocate independent storage before writing.',
    'dst := append([]int(nil), src...)',
  ],
  [
    /Success returned .*nil|typed nil/i,
    'Typed nil',
    'The interface carries a concrete type even though its pointer is nil.',
    'Return a nil interface directly on success.',
    'if ok { return nil }',
  ],
  [
    /panic:/,
    'Runtime panic',
    'Execution stopped inside a failing operation.',
    'Read the panic message, then locate the first frame in your code. Reproduce with the smallest input.',
  ],
  [
    /--- FAIL:|^Expected |^Check main|^Your test missed/m,
    'Behavior mismatch',
    'The program ran, but a check observed an unexpected result.',
    'Compare the reported input and expected output. Trace that case by hand.',
  ],
  [
    /ENOENT|permission denied|Time limit exceeded|no space left/i,
    'Execution problem',
    'The grader could not finish. This does not establish a code defect.',
    'Check the Go installation, available resources and whether the program exits.',
  ],
]
function explain(raw, source = '', lesson = {}, failures = 0) {
  const audit =
    lesson.fn === 'audit' && /missing return|not enough return values/.test(raw)
  const match = audit
    ? require('../../content/topics/log-classification/audit').diagnostic
    : rules.find(([pattern]) => pattern.test(raw))
  const [, title, meaning, fix, example] = match || [
    null,
    'Check failed',
    'The diagnostic does not match a known pattern.',
    'Read the first diagnostic and compare the function with the required signature.',
  ]
  const position = raw.match(
    /(?:^|[\s/\\])((?:main|age_test|words|handler)\.go):(\d+)/m,
  )
  const line = position && Number(position[2])
  const code = line && source.split('\n')[line - 1]?.trim()
  const evidence = raw
    .split('\n')
    .map((s) => s.trim())
    .find((s) => match?.[0].test(s) || /\.go:\d+:/.test(s))
  const result = raw.split('\n').find((s) => /\w+_test\.go:\d+:/.test(s))
  const trace =
    /panic:/.test(raw) && line
      ? 'Skip runtime frames. Start at ' +
        position[1] +
        ':' +
        line +
        ' and read down to see who called it. '
      : ''
  return {
    title,
    meaning,
    fix:
      trace +
      (title === 'Unknown identifier' && lesson.fn
        ? require('./coaching').detail(raw, lesson) + ' ' + fix
        : fix),
    where: position ? position[1] + ' · line ' + line : '',
    evidence: (result || evidence || raw).trim().slice(0, 260),
    code: code?.slice(0, 200),
    example: failures >= 2 ? example || lesson.example : undefined,
    guide:
      failures >= 4
        ? [
            '1. Recheck ' + (lesson.signature || 'the function contract'),
            '2. ' + (lesson.hints?.[1] || fix),
            '3. Re-run the failing input, then the full tests.',
          ].join('\n')
        : undefined,
    raw: raw.slice(0, 6000),
  }
}
module.exports = { explain }
