// Short answers are deliberately bounded. The final column is the teach-back rubric.
const bank = {}
function read(text) {
  for (const line of text.trim().split('\n')) {
    const [id, recall, answer, edge, result, rubric] = line.split('|')
    if (bank[id] || !rubric) throw Error('Invalid mastery item ' + id)
    bank[id] = { recall, answer, edge, result, rubric }
  }
}
read(`
hello|Which function runs after executable initialization? Name only.|main/main()|How many lines does an empty main function print by itself?|0/zero|Distinguish package declaration, entry point and output. Explain automatic semicolon insertion and how Println ends a line.
add|Which keyword sends a result back to the caller?|return|What does double(-3) return if it returns n+n?|-6|Trace arguments into grouped parameters and give a mixed-type example. Explain how return differs from printing.
bill|Which keyword declares a fixed value?|const|Can a variable initialized with := be reassigned in the same scope using =?|yes/true|Separate a fixed fee from a changing quantity. Explain type inference, reassignment and why a constant cannot change.
mean|What is 9 / 4 with two int variables?|2|What is float64(-5 / 2)?|-2/-2.0|Integer division truncates toward zero. Convert an operand before dividing to keep fractions.
even|Which operator gives the integer remainder?|%|What is -5 % 2 in Go?|-1|Remainder follows the dividend sign. Check oddness against zero instead of one.
clamp|Which keyword starts a conditional branch?|if|Clamp 101 into the inclusive interval [1, 100]. What is returned?|100|Separate below, inside and above. Explain why a boundary is already valid.
label|Which switch clause handles unmatched values?|default|Which keyword explicitly continues into the following expression switch case?|fallthrough|Explain the default exit after a matching case and when control continues.
sum|Which Go keyword starts a loop?|for|How many iterations for i := 2; i < 2; i++ ?|0/zero|Trace initialization, condition, body and update. Test the empty range.
positive|Which keyword iterates over slice indices and values?|range|What is the first index yielded for []int{8,9}?|0/zero|Identify the two results and why the blank identifier discards an index.
filter|Which built-in adds elements to a slice and returns the resulting slice?|append|Can appending beyond capacity keep using the same backing array?|no/false|Explain the returned length and allocation when capacity runs out.
clone|Which built-in transfers elements between existing slices?|copy|How many elements does copy transfer into a slice of length zero and capacity ten?|0/zero|Separate length from capacity. Allocate enough destination length for independent storage.
letters|What unit does len measure for strings?|bytes/byte|How many runes are in the string "Go界"?|3/three|Contrast UTF-8 bytes, code points and user-perceived characters.
count|What is the zero value for an int map element?|0/zero|Does assignment into a nil map panic?|yes/true|Compare a missing read with a write. Initialize the map before updating counts.
find|What is the type of the second result of a comma-ok map lookup?|bool/boolean|If key k stores false, what is ok in v, ok := m[k]?|true|Distinguish absence from a present zero value.
bump|Which unary operator obtains a variable’s address?|&|Does dereferencing a nil pointer panic?|yes/true|Explain address, pointed-to value and why a guard must come first.
area|What keyword defines a record of named fields in Go?|struct|Does assigning to an int field on a value receiver change the caller’s original field?|no/false|Contrast receiver copies and pointers with an example.
cli|Which built-in reports the number of arguments in a slice?|len|How many elements are in []string{""}?|1/one|Validate both count and content before indexing or using a name.
receive|Which operator receives a channel value?|<-|A closed channel still holds one queued zero. Is ok true on the first receive?|yes/true|Drain buffered values first. Only a closed, empty channel returns false.
invoice|What is 25 percent of 10?|2.5|How much remains after a 100 percent discount on 75?|0/zero|Explain filtering, subtotal and conversion before division.
audit|Which strings function splits text on whitespace?|fields/strings.fields|How many fields does strings.Fields return for three spaces?|0/zero|Explain how to validate a record before counting it and handle blank lines.
batch|Which built-in reports the maximum slice length before reallocation is needed?|cap|Can appending to a subslice with spare capacity overwrite the original array?|yes/true|Explain the shared array and when to copy or restrict capacity.
window|Which type aliases int32 for a Unicode code point?|rune|Can a byte slice of valid UTF-8 end halfway through a character?|yes/true|Explain how to select rune boundaries and handle a short input.
wallet|Which receiver kind allows changing an original numeric field, pointer or value?|pointer/pointer receiver|Does calling a method with a nil pointer receiver always panic?|no/false|Explain pointer mutation and checking a nil receiver before access.
describe|Which type declares a set of required methods?|interface|If only *T defines Name, does T satisfy an interface requiring Name?|no/false|Explain implicit satisfaction and the difference between the two method sets.
typed|What is the zero value of an error interface?|nil|Is an error holding a typed nil *Fault equal to nil?|no/false|Explain dynamic type and value. Return a plain nil on success.
parse|Which formatting verb wraps an error for later inspection?|%w|Does errors.Is find a sentinel wrapped only using %v, with no other link?|no/false|Explain the difference between displaying a cause and preserving its chain.
unique|Which constraint permits equality tests on generic map keys?|comparable|Can []int be used as a map key?|no/false|Explain why equality is needed and how a separate slice preserves input order.
square|Which keyword launches a goroutine?|go|Does main automatically wait for unfinished goroutines when it returns?|no/false|Explain how a result channel synchronizes the worker with its caller.
send|Which statement chooses among channel operations?|select|Can a send on a nil channel alone ever complete?|no/false|Explain how a cancellation case lets a blocked producer exit.
parallel|Which sync type provides exclusive locking? Give the basic type.|mutex/sync.mutex|Is an unprotected counter increment atomic by language guarantee?|no/false|Explain the read-modify-write race and guard all accesses consistently.
pool|Four workers each handle one job at a time. How many can run concurrently at most?|4/four|With two jobs and five workers, how many jobs can be active at most?|2/two|Explain worker bounds, ownership of channel closure and waiting for workers.
merge|What pattern combines several inputs into one output?|fan-in/fan in/fanin|Is closing the output safe while another worker may still send?|no/false|Explain waiting for every sender and cancellation when consumers leave.
retry|What duration in ms follows 50 and 100 in doubling backoff?|200/200ms|Should an already cancelled operation start a new retry?|no/false|Distinguish transient failure from cancellation. Bound attempts and wait time.
reader|Which io sentinel denotes end of input?|EOF/io.EOF|A Read returns n=3 with EOF. How many bytes should be processed?|3/three|Use returned bytes before checking the error and distinguish EOF from failure.
cleanup|Which keyword schedules cleanup on function exit?|defer|Defer printing A then B. Give the combined output order without spaces.|BA|Explain reverse order and registering cleanup only after acquiring a resource.
stream|Which io interface accepts bytes through Write?|writer/io.writer|Should a write that accepts fewer bytes than requested return a non-nil error?|yes/true|Explain checking write errors and injecting a buffer in tests.
flags|Which standard package parses command-line flags?|flag|Which standard stream usually receives diagnostics, stdout or stderr?|stderr|Separate output, diagnostics and status so callers can use each independently.
table|Which testing.T method starts a named subtest?|Run/t.Run|For age >= 18, is exactly 18 allowed?|yes/true|Explain why tests immediately below, at and above expose boundary mistakes.
config|Which os function reads an entire file by name?|ReadFile/os.ReadFile|Does a missing file normally produce a non-nil read error?|yes/true|Separate read, decode and validation errors while preserving context.
transaction|Which transaction method makes changes permanent on success?|Commit/tx.Commit|Should a transaction commit if its second required update fails?|no/false|Explain atomicity, rollback and checking the commit result.
boundsLab|What is the first valid index of a nonempty slice?|0/zero|Does indexing a zero-length slice with positive capacity at 0 panic?|yes/true|Length bounds indexing. Check before accessing the first element.
assertion|What is the type of ok in v, ok := x.(int)?|bool/boolean|For x holding a string, does v, ok := x.(int) panic?|no/false|Compare one-result assertions and comma-ok with a mismatched dynamic type.
reflecttags|Which standard package inspects Go types at runtime?|reflect|Does calling NumField on a non-struct type panic?|yes/true|Check the reflected kind before inspecting fields and account for pointer inputs.
transform|What constraint allows any type parameter without extra operations?|any/interface{}|Can an unconstrained type parameter always use the + operator?|no/false|Explain how a function argument can supply an operation the constraint lacks.
mockstore|Which Go type can specify only the methods a consumer needs?|interface|Must a fake explicitly declare that it implements an interface?|no/false|Explain dependency injection and how a fake makes failures reproducible.
refactor|Should a behavior-preserving refactor change valid outputs?|no/false|Should tests also cover malformed input before refactoring?|yes/true|Explain how characterization tests preserve observable behavior across changes.
schedule|Which runtime function reports current Go CPU parallelism when called with zero?|GOMAXPROCS/runtime.GOMAXPROCS|Does GOMAXPROCS cap the number of live goroutines?|no/false|Distinguish runnable goroutines, parallel execution and the number of jobs.
retain|Can a short subslice retain a large backing array?|yes/true|Does reducing only the capacity of a subslice release the original array?|no/false|Explain reachability and why copying a small retained portion can help.
escape|What analysis decides whether local storage can outlive a stack frame?|escape/escape analysis|Is returning a pointer to a Go local variable safe?|yes/true|Explain storage lifetime and why compiler allocation choices may vary.
collect|Which built-in zeroes slice elements in Go 1.22?|clear|Does reslicing pointers to length zero necessarily remove references from the backing array?|no/false|Explain clearing stale pointers while they are still accessible.
allocations|Which go test flag reports allocation statistics for benchmarks?|-benchmem|Does appending a byte to a full nonempty byte slice require a new backing array?|yes/true|Explain capacity reuse and how to measure allocations per operation.
closedlab|Which built-in signals no more sends on a channel?|close|Does closing an already closed channel panic?|yes/true|Identify who owns closure and why all sends must finish first.
sqlquery|Should user values be passed as query arguments or concatenated? Answer arguments or concatenated.|arguments|Can a normal SQL value placeholder substitute a table identifier?|no/false|Separate query structure from bound values and allowlist dynamic identifiers.
dedupe|What property makes repeating the same operation have the same effect as doing it once?|idempotence/idempotency/idempotent|Two deliveries have the same stable event ID. How many times should the effect occur?|1/once/one|Explain storing the event ID atomically with the effect to survive retries.
quorum|What is a strict majority of five replicas at minimum?|3/three|With five replicas, must any two sets of size two and three intersect?|no/false|Use the sum of set sizes versus replica count. Overlap alone does not guarantee freshness.
health|Which probe decides whether to route traffic to a running instance?|readiness/ready|Should a transient downstream outage alone usually force every healthy process to restart?|no/false|Distinguish traffic readiness from whether the process itself is alive.
incident|Which HTTP status code means too many requests?|429|If two layers each try three times in total, how many downstream attempts are possible per request?|9/nine|Explain multiplied load, retry budgets and when to stop.
project|Which status means method not allowed?|405|How many response body bytes are in an exact ASCII response of ok without a newline?|2/two|Explain checking the method and how a newline can break an exact response contract.
jsonReply|Which media type identifies JSON?|application/json|Can changing normal headers after WriteHeader change the already sent status?|no/false|Set headers before writing status or body. Account for encoding errors.
middleware|Which request method retrieves the current Go context?|Context/r.Context/r.Context()|Does r.WithContext modify the original request in place?|no/false|Explain forwarding the returned request and preserving cancellation.
client|Which response field should a caller close after a successful HTTP request?|Body/resp.Body|Does http.Client.Do automatically return a non-nil error just because the response status is 404?|no/false|Separate transport errors, HTTP status and decoding. Close the body.
cache|Which sync lock permits concurrent readers and exclusive writers?|RWMutex/sync.RWMutex|Can a goroutine safely delete a map entry while holding only a shared read lock?|no/false|Explain exclusive mutation and the exact expiration boundary.
limiter|What pattern slows or rejects producers when capacity is exhausted?|backpressure/back pressure|With a full semaphore, can a nonblocking acquire succeed before any release?|no/false|Explain bounded admission, immediate rejection and releasing on all return paths.
observe|Which metric type accumulates a running total of events?|counter|Should unique user IDs normally be metric labels?|no/false|Explain high cardinality and the distinct roles of aggregate metrics and logs.
server|Which http.Server field limits time spent reading request headers?|ReadHeaderTimeout|Two successful POST increments start from zero. After both finish what count should GET return?|2/two|Explain routing, synchronization across requests and timeout protection.
snapshot|Does assigning one slice to another duplicate the elements?|no/false|Will copying a slice of pointers also deep-copy their target objects?|no/false|Distinguish copying the slice header, the elements and objects they reference.
phantom|What should an error-returning function normally return on success?|nil|Does a nil *Fault become a nil interface when assigned to error?|no/false|Explain why a present dynamic type can make a successful call appear to fail.
lostwrites|Which go test flag detects data races at runtime?|-race|Does one clean race-detector run prove every possible execution safe?|no/false|Explain interleaving, synchronization and the limits of exercised paths.
blocked|Which context method returns the channel closed upon cancellation?|Done/Done()/ctx.Done()|Can a worker stuck on an ordinary channel send observe cancellation without another mechanism?|no/false|Explain selecting between send and cancellation and who waits for shutdown.
search|What ordering does classic ascending binary search require? Answer sorted or arbitrary.|sorted|How many elements remain in a half-open interval [4,4)?|0/zero|Explain the shrinking interval invariant and the empty search case.
tree|What depth does an empty binary tree have when counting nodes?|0/zero|What is the node depth of a tree consisting only of its root, measured as height in nodes?|1/one|Explain the empty base case and why height uses the larger subtree.
paths|Which traversal finds shortest edge counts in an unweighted graph? Use initials.|BFS|What is the distance from a vertex to itself?|0/zero|Explain queue layers and marking visited vertices to avoid cycles.
coins|What technique stores solutions to overlapping subproblems? Use initials.|DP/dynamic programming|How many coins are needed to form amount zero?|0/zero|Explain the zero base case, unreachable amounts and taking the minimum over choices.
rain|Which side limits trapped water, lower or higher boundary?|lower|How many units fit over the center in heights [4,1,3]?|2/two|Subtract local height from the smaller of the two side maxima.
pair|Which Go collection supports lookup of previously seen complements by key?|map|Can a single element 5 alone supply a distinct pair summing to 10?|no/false|Explain checking the complement before inserting the current index and handling duplicates.
`)
module.exports = bank
