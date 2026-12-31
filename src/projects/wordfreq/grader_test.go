package main

import (
	"bytes"
	"errors"
	"io"
	"strings"
	"testing"
)

var errIO = errors.New("unavailable")

type unavailable struct{}

func (unavailable) Read([]byte) (int, error)  { return 0, errIO }
func (unavailable) Write([]byte) (int, error) { return 0, errIO }

func TestErrorChain(t *testing.T) {
	if _, err := countWords(unavailable{}); !errors.Is(err, errIO) {
		t.Errorf("countWords lost the input error: %v", err)
	}
	for _, tc := range []struct {
		name string
		in   io.Reader
		out  io.Writer
	}{
		{"read", unavailable{}, io.Discard},
		{"write", strings.NewReader("a"), unavailable{}},
	} {
		err := run(tc.in, tc.out)
		if !errors.Is(err, errIO) || err == errIO {
			t.Errorf("wrap the %s failure in run with %%w, got %v", tc.name, err)
		}
	}
}

func TestUnicodeAndRepeatability(t *testing.T) {
	for i := 0; i < 5; i++ {
		var out bytes.Buffer
		err := run(strings.NewReader("Été\u2003B\na A b ÉTÉ"), &out)
		if err != nil || out.String() != "a 2\nb 2\nété 2\n" {
			t.Fatalf("check Unicode folding, order and per-call state: got %q, err=%v", out.String(), err)
		}
	}
}
