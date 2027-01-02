# Strings, bytes and runes

**Your goal** · Count the letters in `"héllo"` the way the exercise asks. Why might Go give you **6** when you can see **5**?

[First example](#first-example) · [Follow the bytes](#follow-the-bytes) · [Predict](#predict) · [Try it](#try-it) · [Reference](#reference) · [Ready to solve](#ready-to-solve)

## What is a string?

A string holds a sequence of bytes. A **byte** is a small unit of storage made of eight bits. Use a string for a name, a message or a line from a file.

Write `name := "Mira"` to make a string. You can give the name a new value, but you cannot change individual bytes inside the string.

## First example

Read the program first. To run it, choose **Learn → Experiment** in the instructor and replace the scratch program with this one. Select **Run experiment**. Your exercise stays in its own file.

```go
package main

import (
    "fmt"
    "unicode/utf8"
)

func main() {
    s := "héllo"
    fmt.Println(len(s))
    fmt.Println(utf8.RuneCountInString(s))
}
```

```text
6
5
```

- `s := "héllo"` gives the text a short name.
- `len(s)` counts **bytes**. The letters in this word take six bytes in total.
- `utf8.RuneCountInString(s)` counts **runes**. A rune here means one Unicode code point, the number assigned to a symbol. This word has five.
- `fmt.Println` prints each result on its own line. The imports bring in the printing and text tools.

## Follow the bytes

UTF-8 is a way to write a code point using one to four bytes. Imagine a row of numbered boxes. Each fits one byte. The first box is number 0.

| Byte position | 0   | 1        | 2      | 3   | 4   | 5   |
| ------------- | --- | -------- | ------ | --- | --- | --- |
| Byte value    | 104 | 195      | 169    | 108 | 108 | 111 |
| Letter        | h   | é begins | é ends | l   | l   | o   |

**Where did position 2 go?** It holds the second byte of `é`. A loop using `range` visits the start of each rune, so it jumps from 1 to 3.

```go
package main

import "fmt"

func main() {
    s := "héllo"
    if s == "héllo" {
        fmt.Println(s[0], string(s[0]), s[3:])
    }
    for i, r := range s {
        fmt.Println(i, string(r))
    }
}
```

```text
104 h llo
0 h
1 é
3 l
4 l
5 o
```

- The `if` limits this indexing example to the word we mapped above. The loop works for every input.
- `s[0]` reads the number 104. Here `string(104)` gives the letter `h`. Converting a single byte this way only works reliably for single-byte letters.
- `s[3:]` keeps everything from byte 3 onward, giving `llo`.
- `i` is the starting byte position. `r` is the whole rune. Use `string(r)` to print its symbol.

## Predict

What does `len("Go界")` return? Pick **3**, **5** or **6** before looking.

<details>
<summary>Check your prediction</summary>

**5**. G and o take one byte each. 界 takes three. A rune count would give 3. Replace the word in the first example to check both results.

</details>

## Try it

1. Change `"héllo"` to `"hello"`. Predict both numbers and run the first example.
2. Try `"aé🐹"`. Which positions will the second program print?
3. Try the empty string `""`. How many times does the loop run?

<details>
<summary>Compare your results</summary>

**hello** has five bytes and five runes. **aé🐹** has seven bytes and three runes, starting at 0, 1 and 3. The empty string has zero of each, so the loop prints no rows.

</details>

You have enough to [start the problem](#ready-to-solve). Open any section below when you need it.

## Reference

<details>
<summary>Create strings and choose a representation</summary>

| Form                       | Meaning                                            |
| -------------------------- | -------------------------------------------------- |
| `var empty string`         | Starts as `""`. A string cannot be nil.            |
| `var name string = "Mira"` | Give the type and starting value together.         |
| `name := "Mira"`           | Let Go infer the type inside a function.           |
| `const label = "Go"`       | A fixed value.                                     |
| `"a\nb"`                   | Double quotes let a backslash introduce a newline. |
| `` `C:\new\temp` ``        | Backticks keep the backslashes in a raw string.    |
| `letter := 'é'`            | Single quotes give one rune.                       |

Choose **string** to read or share text, **[]byte** to edit individual bytes, **[]rune** to index or reorder code points, and **strings.Builder** to assemble many pieces.

</details>

<details>
<summary>Search, split and modify text</summary>

Import `"strings"`. Use `s := "go,go"`. Each result below is what you would see with `fmt.Println`. The original string stays the same.

**Search and compare**

| Expression                      | Result |
| ------------------------------- | ------ |
| `strings.Contains(s, "go")`     | `true` |
| `strings.HasPrefix(s, "go")`    | `true` |
| `strings.HasSuffix(s, "go")`    | `true` |
| `strings.Index(s, ",")`         | `2`    |
| `strings.Index(s, "!")`         | `-1`   |
| `strings.Count(s, "go")`        | `2`    |
| `strings.EqualFold("Go", "GO")` | `true` |

**Split and join**

| Expression                              | Result    |
| --------------------------------------- | --------- |
| `strings.Split(s, ",")`                 | `[go go]` |
| `strings.Fields(" a  b ")`              | `[a b]`   |
| `strings.Join([]string{"a", "b"}, "-")` | `a-b`     |

**Modify a copy**

| Expression                          | Result  |
| ----------------------------------- | ------- |
| `strings.ReplaceAll(s, "go", "Go")` | `Go,Go` |
| `strings.ToUpper(s)`                | `GO,GO` |
| `strings.TrimSpace(" hi ")`         | `hi`    |

Try splitting `"go,go"` and joining the pieces with a space. Expect `go go`.

</details>

<details>
<summary>Under the hood · storage, copies and bits</summary>

A Go string can hold any bytes, even invalid UTF-8. This exercise gives you valid UTF-8. The string value describes where the bytes start and how many there are. Assigning it to another variable can share the same read-only bytes. Reassigning either variable leaves the other alone.

```go
package main

import (
    "fmt"
    "math/bits"
    "slices"
)

func main() {
    s := "héllo"
    original := s
    r := []rune(s)
    slices.Reverse(r)
    s = string(r)
    fmt.Println(original, s)
    fmt.Println([]byte("hé"), []rune("hé"))
    fmt.Println(len(s)*8, bits.Len(uint(5)))
}
```

```text
héllo olléh
[104 195 169] [104 233]
48 3
```

Reversing the editable rune slice leaves the original text intact. The rune number 233 uses the bytes 195 and 169 in UTF-8. The text uses 48 bits of data. The number 5 needs three binary digits (101). These measurements answer different questions.

Try `"👍🏽"`. One visible symbol can contain two runes and eight bytes. Reversing runes can separate parts of a symbol.

</details>

<details>
<summary>Convert numbers to text and back</summary>

`Atoi` reads a decimal integer from text. Check its error before using the number. `Itoa` writes decimal digits. Converting a rune to a string gives the symbol with that code point.

```go
package main

import (
    "fmt"
    "strconv"
)

func main() {
    n, err := strconv.Atoi("42")
    if err != nil {
        fmt.Println(err)
        return
    }
    fmt.Println(n + 1)
    fmt.Println(strconv.Itoa(65), string(rune(65)))
}
```

```text
43
65 A
```

Try `"4x"`. The error ends with `invalid syntax`. The early return keeps a bad number out of the calculation.

</details>

<details>
<summary>Break it and repair it</summary>

In the second example, **replace everything inside main** with one row at a time. Keep the `fmt` import. Read the first message that mentions your file and find the line it points to.

| Try this inside main                    | Actual result                                                 | Repair                                                                                          |
| --------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `s := "go"; fmt.Println(s[10])`         | `panic: runtime error: index out of range [10] with length 2` | Check that the index is between 0 and 1.                                                        |
| `s := "go"; s[0] = 'H'; fmt.Println(s)` | `cannot assign to s[0]`                                       | Build a new value with `s = "H" + s[1:]`.                                                       |
| `fmt.Printf("% x", "é"[:1])`            | `c3`                                                          | You kept only the first byte. Print the whole string to see both bytes in hexadecimal, `c3 a9`. |
| `fmt.Println(len("é"))`                 | `2`                                                           | Count runes to get 1.                                                                           |

A compiler error stops the program from starting. A panic stops a running program. The last two lines run successfully but can give the wrong answer for your goal.

</details>

<details>
<summary>Improve it · build a long string</summary>

For a few pieces, use `+`. In a long loop, repeated `+=` can copy the entire growing prefix every time. A builder keeps spare room and can often append directly. If the pieces are already in a slice, consider `strings.Join`.

```go
package main

import (
    "fmt"
    "strings"
)

func main() {
    var out string
    for range 3 {
        out += "go"
    }
    var b strings.Builder
    for range 3 {
        b.WriteString("go")
    }
    fmt.Println(out, b.String(), b.Len())
}
```

```text
gogogo gogogo 6
```

Change both words to `"界"`. The builder reports nine bytes even though you added three runes.

</details>

<details>
<summary>In real code · name limits and log files</summary>

A service might allow five code points in a display name but only six bytes in a storage field. Would `"Go界界"` fit? Four runes pass the first rule. Eight bytes exceed the second. Check the unit before choosing a function.

For log lines, split on whitespace with `strings.Fields`. A blank line produces an empty slice. Check its length before reading the first field.

</details>

## Ready to solve

- Can you explain why `len("é")` returns 2?
- Can you predict which byte position comes after `é` in `"héllo"`?
- Can you choose between counting bytes and counting code points?

Choose **Return to lesson** if you opened an experiment. For **Unicode**, write `func letters(s string) int` in the original file. Return the rune count, including zero for an empty string. Choose **Run**, then **Submit** after a pass.

For other text exercises, follow the task in the instructor. Reopen this page anytime with **F1 → Go Drill Coach: Open Topic Lesson**.
