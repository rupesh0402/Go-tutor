const lab = require('./lab')
module.exports = [
  lab({
    id: 'boundsLab',
    title: 'Predict an empty slice panic',
    signature: 'func last(s []int) (int, bool)',
    goal: 'Experiment. Type the example and use Run and Check once. Then return (0,false) for empty input and the last value with true otherwise.',
    concept:
      'Run a failing boundary case before deciding which inputs need a guard.',
    example: 'func last(s []int) (int, bool) { return s[len(s)-1], true }',
    experiment: {
      pattern: /panic: runtime error: index out of range/,
      repair:
        'An empty slice makes len(s)-1 equal -1. Guard empty input before indexing.',
    },
    hints: [
      'Which input makes the index negative?',
      'Return 0, false before accessing an empty slice.',
    ],
    test: 'if v, ok := last(nil); ok || v != 0 {\n\tt.Fatal("nil needs 0,false")\n}\nif v, ok := last([]int{1, 0}); !ok || v != 0 {\n\tt.Fatal("Zero can be a valid last value")\n}\nif v, ok := last([]int{1, 4}); !ok || v != 4 {\n\tt.Fatal("Return the last value")\n}',
    repair:
      'package main\n\nfunc last(s []int) (int, bool) {\n\tif len(s) == 0 {\n\t\treturn 0, false\n\t}\n\treturn s[len(s)-1], true\n}\n',
  }),
  lab({
    id: 'assertion',
    title: 'Safely narrow an interface',
    signature: 'func text(v any) (string, bool)',
    goal: 'Accept strings and non-nil fmt.Stringer values. Reject nil, nil *strings.Builder and unsupported types with "", false.',
    concept:
      'Type switches inspect the dynamic type. A typed nil still matches its pointer type.',
    example: 'if n, ok := v.(int); ok { return n }',
    hints: [
      'What happens if the dynamic type is *strings.Builder but its value is nil?',
      'Check the specific nil pointer before the broader fmt.Stringer branch.',
    ],
    imports: ['strings', 'time'],
    test: 'for _, c := range []struct {\n\tv  any\n\ts  string\n\tok bool\n}{{nil, "", false}, {42, "", false}, {"", "", true}, {"go", "go", true}, {time.Second, "1s", true}, {(*strings.Builder)(nil), "", false}} {\n\tif s, ok := text(c.v); s != c.s || ok != c.ok {\n\t\tt.Fatalf("%T: got %q,%t", c.v, s, ok)\n\t}\n}',
    repair:
      'package main\n\nimport (\n\t"fmt"\n\t"strings"\n)\n\nfunc text(v any) (string, bool) {\n\tif b, ok := v.(*strings.Builder); ok && b == nil {\n\t\treturn "", false\n\t}\n\tswitch x := v.(type) {\n\tcase string:\n\t\treturn x, true\n\tcase fmt.Stringer:\n\t\treturn x.String(), true\n\t}\n\treturn "", false\n}\n',
  }),
  lab({
    id: 'reflecttags',
    title: 'Inspect a struct schema',
    signature: 'func keys(v any) []string',
    goal: 'Use reflect to list exported struct fields in declaration order. Use the json name before a comma, fall back to the field name and skip "-". Return nil for non-structs.',
    concept:
      'StructField exposes export status and tags. Inspect the type without reading private values.',
    example: 'field := reflect.TypeOf(v).Field(0)',
    hints: [
      'Guard nil before calling Kind.',
      'Check IsExported and split Tag.Get("json") with strings.Cut.',
    ],
    imports: ['slices'],
    test: 'x := struct {\n\tID      int "json:\\"id,omitempty\\""\n\tSkip    int "json:\\"-\\""\n\tName    string\n\tprivate int\n}{}\nif !slices.Equal(keys(x), []string{"id", "Name"}) || keys(nil) != nil || keys(7) != nil {\n\tt.Fatal("Check export status, json options and non-struct values")\n}',
    repair:
      'package main\n\nimport (\n\t"reflect"\n\t"strings"\n)\n\nfunc keys(v any) []string {\n\tt := reflect.TypeOf(v)\n\tif t == nil || t.Kind() != reflect.Struct {\n\t\treturn nil\n\t}\n\tvar out []string\n\tfor i := 0; i < t.NumField(); i++ {\n\t\tf := t.Field(i)\n\t\tif !f.IsExported() {\n\t\t\tcontinue\n\t\t}\n\t\tn, _, _ := strings.Cut(f.Tag.Get("json"), ",")\n\t\tif n == "-" {\n\t\t\tcontinue\n\t\t}\n\t\tif n == "" {\n\t\t\tn = f.Name\n\t\t}\n\t\tout = append(out, n)\n\t}\n\treturn out\n}\n',
  }),
  lab({
    id: 'transform',
    title: 'Generic transformations',
    signature: 'func transform[A, B any](src []A, f func(A) B) []B',
    goal: 'Map each element once in order, preserve nil and allow a different output type.',
    concept:
      'Independent type parameters connect the callback input and output without interface assertions.',
    example: 'func identity[T any](v T) T { return v }',
    hints: [
      'Can you know the output length before the loop?',
      'Allocate []B and assign f(v) at each index.',
    ],
    imports: ['slices', 'strconv'],
    test: 'calls := 0\ngot := transform([]int{2, 1}, func(n int) string { calls++; return strconv.Itoa(n) })\nif calls != 2 || !slices.Equal(got, []string{"2", "1"}) {\n\tt.Fatal("Visit each value once in order")\n}\nif transform([]string(nil), func(s string) int { return len(s) }) != nil {\n\tt.Fatal("Preserve nil")\n}',
    repair:
      'package main\n\nfunc transform[A, B any](src []A, f func(A) B) []B {\n\tif src == nil {\n\t\treturn nil\n\t}\n\tout := make([]B, len(src))\n\tfor i, v := range src {\n\t\tout[i] = f(v)\n\t}\n\treturn out\n}\n',
  }),
  lab({
    id: 'mockstore',
    title: 'Inject a storage dependency',
    signature:
      'func lookupName(ctx context.Context, s Store, id int) (string, error)',
    goal: 'Declare Store with Name(context.Context,int) (string,error). Forward context and ID once. On failure return an empty name and wrap the error with the ID.',
    concept:
      'A small consumer-owned interface lets a fake record calls without a running database.',
    example: 'type Clock interface { Now() time.Time }',
    hints: [
      'Which method does the caller actually need?',
      'Use fmt.Errorf with %d and %w to preserve the lookup ID and cause.',
    ],
    imports: ['context', 'strings', 'errors'],
    support:
      'type fakeName struct{ calls int;ctx context.Context };func(f *fakeName)Name(ctx context.Context,id int)(string,error){f.calls++;f.ctx=ctx;if id==3{return "Ada",nil};return "",context.Canceled}',
    test: 'ctx, cancel := context.WithCancel(context.Background())\ndefer cancel()\ns := new(fakeName)\nif v, e := lookupName(ctx, s, 3); v != "Ada" || e != nil || s.calls != 1 || s.ctx != ctx {\n\tt.Fatal("Forward the caller context and ID once")\n}\nif v, e := lookupName(ctx, s, 42); v != "" || !errors.Is(e, context.Canceled) || !strings.Contains(e.Error(), "42") || s.calls != 2 {\n\tt.Fatal("Wrap the lookup cause with ID 42")\n}',
    repair:
      'package main\n\nimport (\n\t"context"\n\t"fmt"\n)\n\ntype Store interface {\n\tName(context.Context, int) (string, error)\n}\n\nfunc lookupName(ctx context.Context, s Store, id int) (string, error) {\n\tn, e := s.Name(ctx, id)\n\tif e != nil {\n\t\treturn "", fmt.Errorf("name %d: %w", id, e)\n\t}\n\treturn n, nil\n}\n',
  }),
  lab({
    id: 'refactor',
    broken:
      'package main\n\nimport "strings"\n\nfunc labels(line string) []string {\n\tparts := strings.Split(line, ",")\n\tout := []string{strings.ToLower(strings.TrimSpace(parts[0]))}\n\tif len(parts) > 1 {\n\t\tout = append(out, strings.ToLower(strings.TrimSpace(parts[1])))\n\t}\n\treturn out\n}\n',
    title: 'Read and refactor a parser',
    signature: 'func labels(line string) []string',
    goal: 'Replace duplicated branches in the starter. Accept any number of comma-separated labels. Trim spaces, lowercase, skip blanks and preserve order.',
    concept:
      'Capture existing behavior in tests before generalizing repeated logic.',
    example: 'for _, field := range strings.Split(line, ",") { _ = field }',
    hints: [
      'Can the two branches become a single loop?',
      'Normalize before testing for an empty label.',
    ],
    imports: ['slices'],
    test: 'if !slices.Equal(labels(" A, b "), []string{"a", "b"}) || !slices.Equal(labels("X,,  ,y,Z"), []string{"x", "y", "z"}) || len(labels("")) != 0 {\n\tt.Fatal("Check blanks, normalization and more than two fields")\n}',
    repair:
      'package main\n\nimport "strings"\n\nfunc labels(line string) []string {\n\tvar out []string\n\tfor _, s := range strings.Split(line, ",") {\n\t\tif v := strings.ToLower(strings.TrimSpace(s)); v != "" {\n\t\t\tout = append(out, v)\n\t\t}\n\t}\n\treturn out\n}\n',
  }),
]
