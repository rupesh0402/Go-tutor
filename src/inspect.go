// Inspect the buffer without executing learner code.
package main

import (
	"bytes"
	"encoding/json"
	"go/ast"
	"go/format"
	"go/parser"
	"go/token"
	"io"
	"os"
	"strconv"
)

func fields(fset *token.FileSet, list *ast.FieldList) []string {
	var types []string
	if list != nil {
		for _, field := range list.List {
			var text bytes.Buffer
			format.Node(&text, fset, field.Type)
			for i := 0; i < max(1, len(field.Names)); i++ {
				types = append(types, text.String())
			}
		}
	}
	return types
}

func analyze(fset *token.FileSet, fn *ast.FuncDecl) map[string]any {
	out := map[string]any{"inputs": fields(fset, fn.Type.Params), "outputs": fields(fset, fn.Type.Results)}
	ast.Inspect(fn.Body, func(n ast.Node) bool {
		switch x := n.(type) {
		case *ast.FuncLit:
			return false
		case *ast.AssignStmt:
			if x.Tok == token.DEFINE {
				out["var"] = true
			}
		case *ast.GenDecl:
			out[x.Tok.String()] = true
		case *ast.ForStmt, *ast.RangeStmt:
			out["loop"] = true
		case *ast.IfStmt:
			out["if"] = true
		case *ast.SwitchStmt:
			out["switch"] = true
		case *ast.CallExpr:
			if id, ok := x.Fun.(*ast.Ident); ok && id.Name == "append" {
				out["append"] = true
			}
		}
		return true
	})
	return out
}

func main() {
	src, err := io.ReadAll(os.Stdin)
	if err != nil {
		panic(err)
	}
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, "main.go", src, parser.AllErrors)
	result := map[string]any{"schema": 2}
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
				if err == nil {
					result["shape:"+fn.Name.Name] = analyze(fset, fn)
				}
			}
		}
	}
	if err := json.NewEncoder(os.Stdout).Encode(result); err != nil {
		panic(err)
	}
}
