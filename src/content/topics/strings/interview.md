## Reverse a string

Reverse a string that may contain non-English characters.

Hint: Convert to runes, then swap from both ends.

```go
package main

import "fmt"

func main() {
    r := []rune("héllo")
    for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
        r[i], r[j] = r[j], r[i]
    }
    fmt.Println(string(r))
}
```

```text
olléh
```

## Palindrome check

Is the word the same both ways?

Hint: Two pointers moving inward.

```go
package main

import "fmt"

func isPal(s string) bool {
    r := []rune(s)
    for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
        if r[i] != r[j] {
            return false
        }
    }
    return true
}

func main() { fmt.Println(isPal("level"), isPal("go")) }
```

```text
true false
```

## Anagram check

Do two words use the same letters the same number of times?

Hint: Count up for one word and down for the other.

```go
package main

import "fmt"

func anagram(a, b string) bool {
    count := map[rune]int{}
    for _, r := range a {
        count[r]++
    }
    for _, r := range b {
        count[r]--
    }
    for _, n := range count {
        if n != 0 {
            return false
        }
    }
    return true
}

func main() { fmt.Println(anagram("listen", "silent"), anagram("go", "got")) }
```

```text
true false
```
