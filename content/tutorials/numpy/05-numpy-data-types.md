---
title: NumPy data types
summary: Integer, float, boolean and text dtypes, choosing sizes to save memory, converting with astype, overflow, and checking types safely.
chapter: Arrays
minutes: 10
quiz:
  - q: "How do you convert an array to 32-bit floats?"
    kind: single
    options: ["arr.dtype = float32", "arr.astype(np.float32)", "np.float(arr)"]
    correct: [1]
    explain: "astype returns a new array with the requested type."
  - q: "What range of values can int8 hold?"
    kind: single
    options: ["0 to 255", "-128 to 127", "Any integer"]
    correct: [1]
    explain: "8 bits signed: -128 to 127. uint8 holds 0 to 255."
  - q: "What happens when you add 1 to an int8 array holding 127?"
    kind: single
    options: ["It becomes 128", "It wraps around to -128 (overflow)", "An error is always raised"]
    correct: [1]
    explain: "Fixed-size integers wrap around silently in array maths."
  - q: "What does `np.array([1.9, -1.9]).astype(int)` give?"
    kind: single
    options: ["[2 -2]", "[1 -1]", "[1 -2]"]
    correct: [1]
    explain: "astype(int) truncates toward zero; use np.round first to round."
  - q: "Which dtype uses the least memory per element?"
    kind: single
    options: ["float64", "int32", "uint8"]
    correct: [2]
    explain: "uint8 uses 1 byte; int32 uses 4; float64 uses 8."
---
Every NumPy array has a **dtype** (data type) that says what kind of number each element is and how many bytes it takes. Python hides these details: a Python `int` can grow as large as you like. NumPy instead uses fixed-size types, like the C language, because that is what makes arrays compact and fast. Understanding dtypes helps you save memory, avoid silent errors such as overflow, and read data correctly.

## The main types

```python
import numpy as np

print(np.array([1, 2, 3]).dtype)
print(np.array([1.5, 2.0]).dtype)
print(np.array([True, False]).dtype)
print(np.array(["red", "green"]).dtype)
print(np.array([1 + 2j]).dtype)
```

```text
int64
float64
bool
<U5
complex128
```

| Kind | Common dtypes | Used for |
|---|---|---|
| Signed integers | `int8`, `int16`, `int32`, `int64` | counts, IDs, whole numbers |
| Unsigned integers | `uint8`, `uint16`, `uint32`, `uint64` | values that are never negative, such as pixels |
| Floats | `float16`, `float32`, `float64` | measurements, money calculations, anything with decimals |
| Boolean | `bool` | True / False masks |
| Text | `<U10` (Unicode, up to 10 characters) | labels; Pandas is better for text |
| Complex | `complex128` | engineering and signal processing |

The number is the size in **bits**: `int64` uses 64 bits (8 bytes) per element. The defaults on most computers are `int64` and `float64`.

## Size, range and memory

Smaller types hold a smaller range of values but use less memory. `np.iinfo` and `np.finfo` show the limits:

```python
import numpy as np

for t in (np.int8, np.uint8, np.int16, np.int32):
    info = np.iinfo(t)
    print(t.__name__, info.min, "to", info.max)
print("float32 precision:", np.finfo(np.float32).precision, "digits")
print("float64 precision:", np.finfo(np.float64).precision, "digits")
```

```text
int8 -128 to 127
uint8 0 to 255
int16 -32768 to 32767
int32 -2147483648 to 2147483647
float32 precision: 6 digits
float64 precision: 15 digits
```

`float32` keeps about 6 significant digits and `float64` about 15. For most data analysis `float64` is the safe choice; machine learning often uses `float32` to halve memory and speed up calculations.

The saving adds up quickly:

```python
import numpy as np

pixels = np.zeros((1000, 1000, 3))
print(pixels.dtype, pixels.nbytes / 1_000_000, "MB")
small = pixels.astype(np.uint8)
print(small.dtype, small.nbytes / 1_000_000, "MB")
print("itemsize:", pixels.itemsize, "vs", small.itemsize, "bytes")
```

```text
float64 24.0 MB
uint8 3.0 MB
itemsize: 8 vs 1 bytes
```

A one-megapixel colour image takes 24 MB as `float64` but only 3 MB as `uint8`, which is why images use `uint8` (values 0 to 255).

## Choosing a type when creating

Pass `dtype` when you create the array:

```python
import numpy as np

counts = np.zeros(5, dtype=np.int32)
ratios = np.array([1, 2, 3], dtype=np.float32)
flags = np.ones(3, dtype=bool)
print(counts.dtype, ratios.dtype, flags.dtype)
print(ratios)
```

```text
int32 float32 bool
[1. 2. 3.]
```

You can write the type as a NumPy object (`np.int32`), a string (`"int32"`) or a Python type (`int`, `float`, `bool`, which mean the defaults).

## Converting with astype

`astype` returns a **new** array with a different type. The original is unchanged:

```python
import numpy as np

prices = np.array([1.99, 2.50, -1.70])
print(prices.astype(int))
print(np.round(prices).astype(int))
print(np.floor(prices).astype(int))
print(prices.dtype)
```

```text
[ 1  2 -1]
[ 2  2 -2]
[ 1  2 -2]
float64
```

Converting floats to integers **truncates** toward zero: 1.99 becomes 1 and -1.70 becomes -1. To round properly, call `np.round` first. Note that `np.round` rounds exact halves to the nearest **even** number, so 2.50 becomes 2 (and 3.50 would become 4); this "banker's rounding" avoids a bias toward larger numbers. `np.floor` always rounds down, so -1.70 becomes -2.

### Text to numbers

Numbers read from text files or forms arrive as strings. `astype` converts them, as long as every value is a valid number:

```python
import numpy as np

raw = np.array(["12", "7", "30"])
print(raw.dtype, raw + raw)
numbers = raw.astype(int)
print(numbers.dtype, numbers + numbers)
try:
    np.array(["12", "seven"]).astype(int)
except ValueError:
    print("ValueError: 'seven' is not a number")
```

```text
<U2 ['1212' '77' '3030']
int64 [24 14 60]
ValueError: 'seven' is not a number
```

Adding the strings joined them ("12" + "12" is "1212"). After converting, the maths is right. One invalid value stops the whole conversion, so clean text first (Pandas' `pd.to_numeric(errors="coerce")` is gentler for messy data).

## Overflow: when numbers do not fit

Because integer types have a fixed size, a result that is too large **wraps around** without any error in array maths:

```python
import numpy as np

small = np.array([120, 127], dtype=np.int8)
print(small + 10)
pixels = np.array([250, 200], dtype=np.uint8)
print(pixels + 10)
print(pixels.astype(np.int16) + 10)
```

```text
[-126 -119]
[  4 210]
[260 210]
```

127 + 10 became -119, and the pixel value 250 + 10 became 4. These are silent bugs. The fix is to convert to a larger type **before** the calculation, as in the last line, or to clip the result (conditions page).

`int64` has a huge range (about ±9.2 × 10¹⁸), so overflow is rare with the default type, but it does happen with large products and factorials:

```python
import numpy as np

numbers = np.arange(1, 25, dtype=np.int64)
print(np.prod(numbers[:20]))
print(np.prod(numbers) > 0)
print(np.prod(numbers.astype(float)))
```

```text
2432902008176640000
False
6.204484017332394e+23
```

20! fits in `int64`, but 24! does not, and the integer result is nonsense (it is not even positive). As a float, the answer is approximately right.

## Type promotion: mixing types

When you combine arrays of different types, NumPy picks a result type that can hold both:

```python
import numpy as np

ints = np.array([1, 2, 3])
floats = np.array([0.5, 0.5, 0.5])
print((ints + floats).dtype)
print((ints / 2).dtype, ints / 2)
print((ints // 2).dtype, ints // 2)
print((np.array([True, False]) + 1).dtype)
```

```text
float64
float64 [0.5 1.  1.5]
int64 [0 1 1]
int64
```

- int + float gives float.
- Division `/` always gives float, even for integers.
- Floor division `//` keeps integers.
- Booleans count as 0 and 1, so `True + 1` is 2. Summing a boolean array counts the `True` values, a trick used constantly.

## Checking the type in code

To test what kind of numbers an array holds, use `np.issubdtype` rather than comparing names, because there are many sizes of each kind:

```python
import numpy as np

for arr in (np.array([1, 2]), np.array([1.5]), np.array([1, 2], dtype=np.uint8), np.array(["a"])):
    print(arr.dtype, np.issubdtype(arr.dtype, np.integer), np.issubdtype(arr.dtype, np.floating))
```

```text
int64 True False
float64 False True
uint8 True False
<U1 False False
```

## Common mistakes

- **Expecting `astype(int)` to round.** It truncates; use `np.round` first.
- **Doing maths on `uint8` images** and getting wrapped values. Convert to a larger type first.
- **Numbers stored as text**, so `+` joins strings. Convert with `astype`.
- **Comparing floats with `==`** after calculations. Use `np.isclose` (next pages).
- **Choosing `float16`** to save memory and losing precision; `float32` is the usual compromise.

## Summary

- Every array has one `dtype` with a fixed size in bits, such as `int64`, `float64`, `uint8` or `bool`.
- Smaller types save memory but hold a smaller range; check limits with `np.iinfo` and `np.finfo`.
- `astype` converts and returns a new array; float to int truncates toward zero.
- Fixed-size integers overflow silently; convert to a larger type before risky calculations.
- Mixed types are promoted; `/` always gives floats; booleans count as 0 and 1.
