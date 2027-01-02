## What you used

You counted Unicode code points in a UTF-8 string.

## Why it works

A range loop decodes a whole rune at each step. The byte positions in “héllo” start at 0, 1, 3, 4 and 5. Counting the steps gives five. RuneCountInString does that count directly.

## How it breaks

Counting bytes with len gives 6 for “héllo”. Tests using only “hello” would miss this mistake. Include both inputs and an empty string.

## In real code

Check the unit before validating a name. A storage limit may count bytes, while a form may count code points. Even one visible emoji can contain several code points.
