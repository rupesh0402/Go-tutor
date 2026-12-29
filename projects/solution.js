// Display only after three failed submissions. Never write into the learner's files.
module.exports = {
  'words.go': `package main

import (
	"bufio"
	"io"
	"strings"
)

func countWords(in io.Reader) (map[string]int, error) {
	counts := make(map[string]int)
	scanner := bufio.NewScanner(in)
	scanner.Split(bufio.ScanWords)
	for scanner.Scan() {
		counts[strings.ToLower(scanner.Text())]++
	}
	return counts, scanner.Err()
}
`,
  'main.go': `package main

import (
	"fmt"
	"io"
	"os"
	"sort"
)

func main() {
	if err := run(os.Stdin, os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run(in io.Reader, out io.Writer) error {
	counts, err := countWords(in)
	if err != nil {
		return fmt.Errorf("read words: %w", err)
	}
	keys := make([]string, 0, len(counts))
	for key := range counts {
		keys = append(keys, key)
	}
	sort.Strings(keys)
	for _, key := range keys {
		if _, err := fmt.Fprintf(out, "%s %d\\n", key, counts[key]); err != nil {
			return fmt.Errorf("write count: %w", err)
		}
	}
	return nil
}
`,
}
