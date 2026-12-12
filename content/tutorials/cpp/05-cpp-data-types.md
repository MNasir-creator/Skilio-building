---
title: C++ data types
summary: Integer, floating-point, character and boolean types, their sizes and ranges, signed and unsigned numbers, overflow, precision, and fixed-width types.
chapter: Basics
minutes: 11
quiz:
  - q: "Which type should you normally use for decimal numbers?"
    kind: single
    options: ["float", "double", "int"]
    correct: [1]
    explain: "double has about 15 significant digits; float only about 7."
  - q: "What does `sizeof(int)` give on most modern computers?"
    kind: single
    options: ["2", "4", "8"]
    correct: [1]
    explain: "int is usually 4 bytes (32 bits)."
  - q: "What is the result of `7 / 2` in C++?"
    kind: single
    options: ["3.5", "3", "4"]
    correct: [1]
    explain: "Dividing two ints gives an int; the decimal part is dropped."
  - q: "What happens when an unsigned int at 0 is decreased by 1?"
    kind: single
    options: ["It becomes -1", "It wraps around to a huge positive number", "The program stops"]
    correct: [1]
    explain: "Unsigned numbers wrap around modulo 2^n."
  - q: "Which header gives fixed-width types such as std::int64_t?"
    kind: single
    options: ["<cstdint>", "<iostream>", "<string>"]
    correct: [0]
    explain: "<cstdint> defines int8_t, int32_t, int64_t, uint8_t and friends."
---
Every value in C++ has a **type** that decides how much memory it uses, which values it can hold, and which operations are allowed. Choosing the right type matters more than in Python: an integer type has a fixed range and can overflow, a decimal type has limited precision, and mixing types can quietly change results. This page tours the built-in types, their sizes and limits, and the surprises to watch for.

## The fundamental types

```cpp
#include <iostream>

int main() {
    int whole = 42;
    double decimal = 3.14159;
    float smaller = 2.5f;
    char letter = 'C';
    bool ready = true;

    std::cout << whole << " " << decimal << " " << smaller << " "
              << letter << " " << ready << "\n";
    std::cout << std::boolalpha << ready << "\n";
    return 0;
}
```

```text
42 3.14159 2.5 C 1
true
```

- Integer types (`int`, `long`, `short`, `long long`) hold whole numbers.
- Floating-point types (`double`, `float`) hold decimals. The `f` suffix makes `2.5f` a `float` literal.
- `char` holds a single character (stored as a small number).
- `bool` holds `true` or `false`, which print as `1` and `0` unless you use `std::boolalpha`.

## Sizes and ranges

`sizeof` gives the size of a type in **bytes**, and `std::numeric_limits` gives its range:

```cpp
#include <iostream>
#include <limits>

int main() {
    std::cout << "char:      " << sizeof(char) << " byte\n";
    std::cout << "short:     " << sizeof(short) << " bytes\n";
    std::cout << "int:       " << sizeof(int) << " bytes\n";
    std::cout << "long long: " << sizeof(long long) << " bytes\n";
    std::cout << "float:     " << sizeof(float) << " bytes\n";
    std::cout << "double:    " << sizeof(double) << " bytes\n";
    std::cout << "int range: " << std::numeric_limits<int>::min() << " to "
              << std::numeric_limits<int>::max() << "\n";
    std::cout << "long long max: " << std::numeric_limits<long long>::max() << "\n";
    return 0;
}
```

```text
char:      1 byte
short:     2 bytes
int:       4 bytes
long long: 8 bytes
float:     4 bytes
double:    8 bytes
int range: -2147483648 to 2147483647
long long max: 9223372036854775807
```

The C++ standard only guarantees **minimum** sizes, so these can vary between platforms, but the values above are what you get on virtually every modern PC, Mac and phone. An `int` holds about ±2.1 billion; `long long` holds about ±9.2 × 10¹⁸.

## Integers and overflow

If a calculation goes beyond a type's range, it **overflows**. For signed types like `int` that is **undefined behaviour**: the program may produce nonsense. A world population or the number of milliseconds in a month easily exceeds `int`:

```cpp
#include <iostream>

int main() {
    long long population = 8'100'000'000LL;
    long long ms_per_month = 31LL * 24 * 60 * 60 * 1000;
    std::cout << population << "\n";
    std::cout << ms_per_month << "\n";
    return 0;
}
```

```text
8100000000
2678400000
```

- The `'` digit separators make big numbers readable; they are ignored by the compiler.
- The `LL` suffix makes a literal `long long`, so the multiplication is done in `long long` from the start. Writing `31 * 24 * 60 * 60 * 1000` would multiply `int`s and overflow **before** the result is stored.

Use `int` for ordinary counts, and `long long` (or `std::int64_t`) when values may exceed about two billion.

## Unsigned integers

`unsigned` types hold only non-negative values, with twice the positive range. They **wrap around** instead of going negative, which causes classic bugs:

```cpp
#include <iostream>

int main() {
    unsigned int items = 0;
    items = items - 1;
    std::cout << items << "\n";
    unsigned char level = 255;
    level = level + 1;
    std::cout << static_cast<int>(level) << "\n";
    return 0;
}
```

```text
4294967295
0
```

0 − 1 became 4,294,967,295. Use unsigned types for bit patterns and sizes from the standard library (`size_t`), but prefer plain `int` for numbers you do arithmetic on.

## Fixed-width integers

When the exact size matters (file formats, networking, embedded devices), use the types from `<cstdint>`:

```cpp
#include <cstdint>
#include <iostream>

int main() {
    std::int8_t tiny = 100;
    std::int32_t medium = 2'000'000'000;
    std::int64_t big = 9'000'000'000'000'000'000;
    std::uint8_t pixel = 255;
    std::cout << sizeof(tiny) << " " << sizeof(medium) << " " << sizeof(big) << "\n";
    std::cout << medium << " " << big << " " << static_cast<int>(pixel) << "\n";
    return 0;
}
```

```text
1 4 8
2000000000 9000000000000000000 255
```

`int8_t` and `uint8_t` are really character types, so `cout` would print them as characters; converting to `int` prints the number.

## Floating-point numbers

`double` keeps about 15–16 significant digits; `float` about 7. Use `double` unless memory is very tight:

```cpp
#include <iomanip>
#include <iostream>

int main() {
    float f = 1.0f / 3.0f;
    double d = 1.0 / 3.0;
    std::cout << std::setprecision(17);
    std::cout << "float:  " << f << "\n";
    std::cout << "double: " << d << "\n";
    std::cout << "0.1 + 0.2 = " << 0.1 + 0.2 << "\n";
    return 0;
}
```

```text
float:  0.3333333432674408
double: 0.33333333333333331
0.1 + 0.2 = 0.30000000000000004
```

Floating-point numbers are stored in binary, so most decimals, such as 0.1, are approximations. With enough digits shown, `0.1 + 0.2` is not exactly `0.3`. Never compare doubles with `==` after calculations; check that the difference is tiny instead (maths page). For money, store whole **cents** in an integer type.

Scientific notation works for very large or small values:

```cpp
#include <iostream>

int main() {
    double light_speed = 2.998e8;
    double electron_mass = 9.109e-31;
    std::cout << light_speed << " " << electron_mass << "\n";
    return 0;
}
```

```text
2.998e+08 9.109e-31
```

## Integer division

Dividing two integers gives an **integer**: the decimal part is cut off. This is one of the most common beginner bugs:

```cpp
#include <iostream>

int main() {
    int total = 7, people = 2;
    std::cout << total / people << "\n";
    std::cout << total % people << "\n";
    std::cout << static_cast<double>(total) / people << "\n";
    std::cout << 7.0 / 2 << "\n";
    return 0;
}
```

```text
3
1
3.5
3.5
```

`%` gives the remainder. To get a decimal answer, make at least one side a `double`, either with a cast (next page) or by writing `7.0`.

## Characters are small numbers

A `char` stores a character code (ASCII for basic English letters). You can do arithmetic on it:

```cpp
#include <iostream>

int main() {
    char letter = 'A';
    std::cout << letter << " has code " << static_cast<int>(letter) << "\n";
    char next = letter + 1;
    std::cout << next << "\n";
    char digit = '7';
    std::cout << digit - '0' << "\n";
    return 0;
}
```

```text
A has code 65
B
7
```

`'7' - '0'` converts a digit character to its number value, a trick used when parsing text.

## Booleans

`bool` holds the result of comparisons and conditions:

```cpp
#include <iostream>

int main() {
    int age = 20;
    bool adult = age >= 18;
    bool teenager = age >= 13 && age <= 19;
    std::cout << std::boolalpha << adult << " " << teenager << "\n";
    std::cout << std::noboolalpha << adult + adult << "\n";
    return 0;
}
```

```text
true false
2
```

In arithmetic, `true` counts as 1 and `false` as 0.

## Choosing a type

| Value | Type |
|---|---|
| Counts, ages, indexes | `int` |
| Very large whole numbers, IDs, timestamps | `long long` / `std::int64_t` |
| Measurements, averages | `double` |
| Money | integer cents (`long long`) |
| A single character | `char` |
| Yes/no | `bool` |
| Text | `std::string` |
| Exact sizes for files or devices | `<cstdint>` types |

## Common mistakes

- **Integer division** when you expected decimals: `7 / 2` is 3.
- **Overflow** in `int` calculations with large numbers; use `long long` and `LL` literals.
- **Unsigned wrap-around** when subtracting below zero.
- **Comparing doubles with `==`.**
- **Printing `int8_t` / `uint8_t`** and seeing a character instead of a number.

## Summary

- Integer types hold whole numbers within fixed ranges; `int` is about ±2.1 billion, `long long` far more.
- Signed overflow is undefined behaviour; unsigned types wrap around.
- `double` is the default decimal type; floating-point values are approximations.
- Integer division drops the decimal part; `%` gives the remainder.
- `char` is a small number; `bool` is `true`/`false`; `<cstdint>` gives exact-size types.
