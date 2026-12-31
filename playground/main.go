//go:build js && wasm

// One short execution per disposable browser worker. No host file, network or OS packages.
package main

import (
	"fmt"
	"go/parser"
	"go/token"
	"reflect"
	"strings"
	"syscall/js"
	"testing/fstest"

	"github.com/traefik/yaegi/interp"
)

type output struct{ strings.Builder }

func (b *output) Write(data []byte) (int, error) {
	if b.Len()+len(data) > 16384 {
		panic("Output limit reached")
	}
	return b.Builder.Write(data)
}

func run(src string) (result string) {
	defer func() {
		if err := recover(); err != nil {
			result = fmt.Sprint(err)
		}
	}()
	if len(src) > 16000 {
		return "Use a smaller example in the browser."
	}
	file, err := parser.ParseFile(token.NewFileSet(), "main.go", src, 0)
	if err != nil {
		return err.Error()
	}
	if file.Name.Name != "main" {
		return "Start with package main."
	}
	for _, imp := range file.Imports {
		if imp.Path.Value != "\"fmt\"" && imp.Path.Value != "\"strings\"" {
			return "Use the full tutor for this package. Browser practice supports fmt and strings."
		}
	}
	var b output
	i := interp.New(interp.Options{Stdout: &b, Stderr: &b, SourcecodeFilesystem: fstest.MapFS{}})
	err = i.Use(interp.Exports{
		"fmt/fmt": {
			"Print":   reflect.ValueOf(func(args ...any) (int, error) { return fmt.Fprint(&b, args...) }),
			"Println": reflect.ValueOf(func(args ...any) (int, error) { return fmt.Fprintln(&b, args...) }),
			"Printf":  reflect.ValueOf(func(f string, args ...any) (int, error) { return fmt.Fprintf(&b, f, args...) }),
			"Sprintf": reflect.ValueOf(fmt.Sprintf), "Sprint": reflect.ValueOf(fmt.Sprint), "Sprintln": reflect.ValueOf(fmt.Sprintln), "Errorf": reflect.ValueOf(fmt.Errorf),
		},
		"strings/strings": {"Fields": reflect.ValueOf(strings.Fields), "ToLower": reflect.ValueOf(strings.ToLower), "ToUpper": reflect.ValueOf(strings.ToUpper), "TrimSpace": reflect.ValueOf(strings.TrimSpace), "Join": reflect.ValueOf(strings.Join), "Contains": reflect.ValueOf(strings.Contains)},
	})
	if err != nil {
		return err.Error()
	}
	if _, err = i.Eval(src); err != nil {
		return b.String() + err.Error()
	}
	if b.Len() == 0 {
		return "No output. Call fmt.Println inside main to print a value."
	}
	return b.String()
}
func main() { js.Global().Set("result", run(js.Global().Get("source").String())) }
