# Word frequency CLI

Build a Go 1.22 command that reads standard input and writes a sorted frequency report. Use only the standard library. Keep the supplied signatures.

1. Implement `countWords` in `words.go`. Split on Unicode whitespace. Lowercase each word with `strings.ToLower`. Preserve punctuation. Return counts and propagate read failures.
2. Implement `run` in `main.go`. Call `countWords`. Sort keys using Go string order. Write one line per key with one space between word and decimal count. Emit nothing for empty input. Wrap read and write failures with context and preserve the cause for `errors.Is`.
3. Keep `main` responsible for stdin, stdout, stderr and exit status. Add your own edge cases to `words_test.go`.

Click **Terminal** in the instructor sidebar. Run these commands from this folder.

```sh
go test -v
printf 'Go code GO\n' | go run .
go vet ./...
```

Expected output

```text
code 1
go 2
```

Save both source files. Press **F1 → Go Drill Coach: Grade Project**. The grader copies only `main.go` and `words.go` into a clean module, restores the original tests, adds failure cases and runs your executable. It ignores edits to tests and go.mod.

## Review before finishing

- [ ] Is a fresh map created per call? Can you explain the cost of sorting distinct words?
- [ ] Can tests supply a reader or writer without touching process globals?
- [ ] Does every input or output failure retain its cause and identify the operation?
- [ ] Does a repeated run produce identical output? Did you test empty input and punctuation?
- [ ] Are files formatted and names idiomatic? Does `go vet ./...` pass?

Use **Start Project** for a fresh attempt. Reopen this folder's files to continue an existing attempt.
