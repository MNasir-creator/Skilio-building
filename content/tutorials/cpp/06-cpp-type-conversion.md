---
title: Type conversion and casting
summary: How C++ converts between types automatically, explicit conversion with static_cast, rounding versus truncating, converting text to numbers and back, and conversion traps.
chapter: Basics
minutes: 10
quiz:
  - q: "What does `static_cast<int>(9.99)` give?"
    kind: single
    options: ["10", "9", "9.99"]
    correct: [1]
    explain: "Converting a double to an int truncates toward zero."
  - q: "What is the result type of `3 + 2.5`?"
    kind: single
    options: ["int", "double", "float"]
    correct: [1]
    explain: "The int is promoted to double before adding."
  - q: "Which function converts the text \"42\" to an int?"
    kind: single
    options: ["std::stoi(\"42\")", "int(\"42\")", "std::to_string(\"42\")"]
    correct: [0]
    explain: "stoi = string to int. std::to_string goes the other way."
  - q: "Why is `-1 < 1u` false?"
    kind: single
    options: ["A compiler bug", "-1 is converted to a huge unsigned value before comparing", "Because 1u means 1.0"]
    correct: [1]
    explain: "Mixing signed and unsigned converts the signed side; turn on warnings to catch it."
  - q: "How do you round 2.6 to the nearest whole number?"
    kind: single
    options: ["static_cast<int>(2.6)", "std::round(2.6)", "(int)2.6"]
    correct: [1]
    explain: "Casting truncates; std::round from <cmath> rounds."
---
Programs constantly move values between types: dividing whole numbers to get an average, reading numbers from text, printing numbers inside messages. C++ converts some types **automatically** (implicitly) and lets you convert others **explicitly** with a cast. Knowing which conversions happen, and when they lose information, prevents a whole family of subtle bugs.

## Implicit conversions

When an operation mixes types, C++ converts the "smaller" type to the "larger" one first. An `int` meeting a `double` becomes a `double`:

```cpp
#include <iostream>

int main() {
    int whole = 3;
    double half = 2.5;
    auto sum = whole + half;
    std::cout << sum << "\n";
    std::cout << sizeof(sum) << " bytes, so it is a double\n";
    char letter = 'a';
    int code = letter + 1;
    std::cout << code << "\n";
    return 0;
}
```

```text
5.5
8 bytes, so it is a double
98
```

These **promotions** are safe: no information is lost. The rough order is `bool`/`char` → `int` → `long long` → `float` → `double`.

### Narrowing: when information is lost

Converting the other way, from a larger to a smaller type, can **lose** information. C++ still allows it with `=`, quietly:

```cpp
#include <iostream>

int main() {
    double price = 9.99;
    int whole_price = static_cast<int>(price);
    std::cout << whole_price << "\n";
    long long big = 5'000'000'000LL;
    int squeezed = static_cast<int>(big);
    std::cout << squeezed << "\n";
    return 0;
}
```

```text
9
705032704
```

- A `double` to `int` **truncates**: 9.99 becomes 9.
- A value too large for `int` comes out as a completely different number.

The example uses `static_cast` to make the conversion visible on purpose. Writing `int whole_price = price;` does the same silently (warning flags such as `-Wconversion` can catch it), and brace initialisation `int whole_price{price};` refuses to compile at all.

## Explicit conversion: static_cast

`static_cast<Type>(value)` converts a value to another type, and makes your intention clear to readers:

```cpp
#include <iostream>

int main() {
    int total_points = 17;
    int games = 4;
    double wrong = total_points / games;
    double right = static_cast<double>(total_points) / games;
    std::cout << "wrong average: " << wrong << "\n";
    std::cout << "right average: " << right << "\n";
    char c = static_cast<char>(66);
    std::cout << c << "\n";
    return 0;
}
```

```text
wrong average: 4
right average: 4.25
B
```

The "wrong" average divides two `int`s (giving 4) **before** storing the result in a `double`. Casting one operand first makes the division happen in floating point.

You may see older **C-style casts** like `(double)total_points` or `double(total_points)`. They work, but they are harder to search for and can perform dangerous conversions silently; prefer `static_cast` in new code.

## Rounding versus truncating

A cast always truncates toward zero. For other behaviours, use the functions in `<cmath>`:

```cpp
#include <cmath>
#include <iostream>

int main() {
    double values[] = {2.4, 2.5, 2.6, -2.5, -2.6};
    for (double v : values) {
        std::cout << v << ": cast " << static_cast<int>(v)
                  << ", round " << std::round(v)
                  << ", floor " << std::floor(v)
                  << ", ceil " << std::ceil(v) << "\n";
    }
    return 0;
}
```

```text
2.4: cast 2, round 2, floor 2, ceil 3
2.5: cast 2, round 3, floor 2, ceil 3
2.6: cast 2, round 3, floor 2, ceil 3
-2.5: cast -2, round -3, floor -3, ceil -2
-2.6: cast -2, round -3, floor -3, ceil -2
```

- `std::round` rounds to the nearest whole number, with halves going **away from zero** (2.5 becomes 3, −2.5 becomes −3).
- `std::floor` always rounds down; `std::ceil` always rounds up.
- They return a `double`; cast the result if you need an `int`: `static_cast<int>(std::round(v))`.

Rounding to two decimals is a common need, for example for prices:

```cpp
#include <cmath>
#include <iostream>

int main() {
    double amount = 12.3456;
    double rounded = std::round(amount * 100) / 100;
    std::cout << rounded << "\n";
    return 0;
}
```

```text
12.35
```

## Text to numbers

Input from users and files arrives as text. `<string>` provides conversion functions:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string age_text = "42";
    std::string price_text = "19.95";
    int age = std::stoi(age_text);
    double price = std::stod(price_text);
    std::cout << age + 1 << " " << price * 2 << "\n";
    std::cout << std::stoi("123abc") << "\n";
    return 0;
}
```

```text
43 39.9
123
```

| Function | Converts to |
|---|---|
| `std::stoi` | `int` |
| `std::stol`, `std::stoll` | `long`, `long long` |
| `std::stod`, `std::stof` | `double`, `float` |

They read as much of the text as forms a number (`"123abc"` gives 123). If the text does not start with a number at all, they **throw an exception**, which stops the program unless you handle it:

```cpp
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    std::string inputs[] = {"25", "seven", "99999999999"};
    for (const std::string& text : inputs) {
        try {
            int value = std::stoi(text);
            std::cout << text << " -> " << value << "\n";
        } catch (const std::invalid_argument&) {
            std::cout << text << " -> not a number\n";
        } catch (const std::out_of_range&) {
            std::cout << text << " -> too large for int\n";
        }
    }
    return 0;
}
```

```text
25 -> 25
seven -> not a number
99999999999 -> too large for int
```

`try` and `catch` are explained on the exceptions page; for now, this pattern is enough to convert input safely.

## Numbers to text

`std::to_string` turns a number into a `std::string`, which you can then join with other text:

```cpp
#include <iostream>
#include <string>

int main() {
    int score = 95;
    double ratio = 0.5;
    std::string message = "Score: " + std::to_string(score) + "/100";
    std::cout << message << "\n";
    std::cout << std::to_string(ratio) << "\n";
    return 0;
}
```

```text
Score: 95/100
0.500000
```

`std::to_string` always uses six decimals for doubles. For neat formatting, use `std::format` (strings pages) or a string stream with `<iomanip>`.

## Characters and numbers

Converting between a digit character and its value is a common small task:

```cpp
#include <iostream>

int main() {
    char digit = '8';
    int value = digit - '0';
    char back = static_cast<char>('0' + 3);
    std::cout << value * 2 << " " << back << "\n";
    return 0;
}
```

```text
16 3
```

## A trap: signed and unsigned

Comparing a signed and an unsigned number converts the signed one to unsigned, which turns negative numbers into huge positive ones:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> items = {1, 2, 3};
    int target = -1;
    std::cout << std::boolalpha;
    std::cout << (target < static_cast<int>(items.size())) << "\n";
    std::cout << (static_cast<unsigned>(target) > 1000u) << "\n";
    return 0;
}
```

```text
true
true
```

`items.size()` is unsigned. Comparing it directly with a negative `int` would give the wrong answer, and with `-Wall -Wextra` the compiler warns about it. Cast the size to `int` (or use `std::ssize(items)` in C++20) when mixing it with signed numbers.

## Common mistakes

- **Dividing integers** and casting the result instead of an operand: cast **before** dividing.
- **Expecting a cast to round**: use `std::round`.
- **Converting unchecked text** with `std::stoi`: handle the exceptions.
- **Mixing signed and unsigned** in comparisons.
- **Using C-style casts** that hide dangerous conversions.

## Summary

- Mixed expressions promote smaller types (`int` → `double`); narrowing conversions can lose information.
- `static_cast<T>(value)` converts explicitly and clearly.
- Casting a `double` to `int` truncates; `std::round`, `std::floor` and `std::ceil` give other rules.
- `std::stoi`, `std::stod` and friends convert text to numbers (and throw on bad input); `std::to_string` converts back.
- Beware signed/unsigned comparisons; turn on warnings to catch risky conversions.
