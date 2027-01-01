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
	out["hasReturn"] = false
	uninitialized := make(map[string]bool)
	checkWrite := func(expr ast.Expr) {
		if idx, ok := expr.(*ast.IndexExpr); ok {
			if id, ok := idx.X.(*ast.Ident); ok && uninitialized[id.Name] {
				out["nilWrite"] = true
			}
		}
	}
	ast.Inspect(fn.Body, func(n ast.Node) bool {
		switch x := n.(type) {
		case *ast.FuncLit:
			return false
		case *ast.ReturnStmt:
			out["hasReturn"] = true
		case *ast.ValueSpec:
			if _, ok := x.Type.(*ast.MapType); ok && len(x.Values) == 0 {
				for _, name := range x.Names {
					uninitialized[name.Name] = true
				}
			}
		case *ast.IncDecStmt:
			checkWrite(x.X)
		case *ast.AssignStmt:
			for _, lhs := range x.Lhs {
				checkWrite(lhs)
				if name, ok := lhs.(*ast.Ident); ok {
					delete(uninitialized, name.Name)
				}
			}
			if x.Tok == token.DEFINE {
				out["var"] = true
			}
		case *ast.GenDecl:
			out[x.Tok.String()] = true
		case *ast.RangeStmt:
			out["loop"] = true
			value, v := x.Value.(*ast.Ident)
			input, i := x.X.(*ast.Ident)
			if v && i && x.Tok == token.DEFINE && input.Name == value.Name && len(x.Body.List) == 0 {
				out["shadowRange"] = input.Name
			}
		case *ast.ForStmt:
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
	if len(uninitialized) > 0 {
		out["nilMap"] = true
	}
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
