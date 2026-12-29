// Inspect the buffer without executing learner code.
package main

import (
	"encoding/json"
	"go/ast"
	"go/parser"
	"go/token"
	"io"
	"os"
	"strconv"
)

func main() {
	src, err := io.ReadAll(os.Stdin)
	if err != nil {
		panic(err)
	}
	f, err := parser.ParseFile(token.NewFileSet(), "main.go", src, parser.AllErrors)
	result := map[string]any{}
	if err != nil {
		result["error"] = err.Error()
	}
	if f != nil {
		result["pkg"] = f.Name.Name
		for _, imp := range f.Imports {
			p, _ := strconv.Unquote(imp.Path.Value)
			if p == "fmt" {
				result["fmt"] = true
			}
		}
		for _, d := range f.Decls {
			if fn, ok := d.(*ast.FuncDecl); ok && fn.Recv == nil && fn.Body != nil {
				result["func:"+fn.Name.Name] = len(fn.Body.List)
			}
		}
	}
	if err := json.NewEncoder(os.Stdout).Encode(result); err != nil {
		panic(err)
	}
}
