package main

import (
	"bytes"
	"strings"
	"testing"
)

func TestCountWords(t *testing.T) {
	got, err := countWords(strings.NewReader("GO go\tcode"))
	if err != nil || len(got) != 2 || got["go"] != 2 || got["code"] != 1 {
		t.Fatalf("want go=2 code=1, got %v, err=%v", got, err)
	}
}

func TestReport(t *testing.T) {
	for _, tc := range []struct{ input, want string }{
		{"", ""},
		{"red blue RED", "blue 1\nred 2\n"},
		{"Tea tea!", "tea 1\ntea! 1\n"},
	} {
		var out bytes.Buffer
		if err := run(strings.NewReader(tc.input), &out); err != nil {
			t.Errorf("run(%q): %v", tc.input, err)
		} else if out.String() != tc.want {
			t.Errorf("run(%q) = %q, want %q", tc.input, out.String(), tc.want)
		}
	}
}
