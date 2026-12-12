---
title: C++ operators
summary: Arithmetic, assignment, increment, comparison, logical and conditional operators, operator precedence, short-circuit evaluation and the common = versus == bug.
chapter: Basics
minutes: 11
quiz:
  - q: "What is `17 % 5`?"
    kind: single
    options: ["3", "2", "3.4"]
    correct: [1]
    explain: "% gives the remainder: 17 = 3 x 5 + 2."
  - q: "What does `x += 3` mean?"
    kind: single
    options: ["x = 3", "x = x + 3", "x == x + 3"]
    correct: [1]
    explain: "Compound assignment updates the variable using its current value."
  - q: "What is printed by `int a = 5; std::cout << a++ << \" \" << a;`?"
    kind: single
    options: ["5 6", "6 6", "5 5"]
    correct: [0]
    explain: "a++ gives the old value, then increases a."
  - q: "What is the bug in `if (x = 5)`?"
    kind: single
    options: ["None", "It assigns 5 to x instead of comparing, and is always true", "It does not compile"]
    correct: [1]
    explain: "Use == to compare. Compiler warnings catch this."
  - q: "In `a && b`, when is b not evaluated?"
    kind: single
    options: ["When a is false", "When a is true", "Never"]
    correct: [0]
    explain: "If a is false the result must be false, so C++ skips b (short-circuit)."
---
**Operators** are the symbols that combine values: `+` adds, `<` compares, `&&` means "and". C++ has more operators than most languages, and a few behave differently from Python, especially integer division, the increment operators and the logical operators. This page covers the operators you will use every day, the order in which they are applied, and the classic mistakes they cause.

## Arithmetic operators

```cpp
#include <iostream>

int main() {
    int a = 17, b = 5;
    std::cout << "a + b = " << a + b << "\n";
    std::cout << "a - b = " << a - b << "\n";
    std::cout << "a * b = " << a * b << "\n";
    std::cout << "a / b = " << a / b << "\n";
    std::cout << "a % b = " << a % b << "\n";
    std::cout << "17.0 / 5 = " << 17.0 / 5 << "\n";
    std::cout << "-a = " << -a << "\n";
    return 0;
}
```

```text
a + b = 22
a - b = 12
a * b = 85
a / b = 3
a % b = 2
17.0 / 5 = 3.4
-a = -17
```

- `/` between two integers gives an integer (the decimal part is dropped); with a `double` on either side it gives a decimal.
- `%` (modulo) gives the remainder of integer division and only works on integers. It answers questions like "is this even?" (`n % 2 == 0`) or "what is the last digit?" (`n % 10`).
- There is no power operator; use `std::pow` from `<cmath>` (next page).

### Remainders with negative numbers

```cpp
#include <iostream>

int main() {
    std::cout << -17 / 5 << " " << -17 % 5 << "\n";
    std::cout << 17 / -5 << " " << 17 % -5 << "\n";
    return 0;
}
```

```text
-3 -2
-3 2
```

C++ division **truncates toward zero**, and the remainder takes the sign of the left operand. Python gives different answers here (it rounds down), so be careful when translating code.

## Assignment operators

`=` stores a value. **Compound assignment** operators update a variable using its current value:

```cpp
#include <iostream>

int main() {
    int points = 10;
    points += 5;
    std::cout << points << "\n";
    points -= 3;
    std::cout << points << "\n";
    points *= 2;
    std::cout << points << "\n";
    points /= 4;
    std::cout << points << "\n";
    points %= 4;
    std::cout << points << "\n";
    return 0;
}
```

```text
15
12
24
6
2
```

## Increment and decrement

`++` adds 1 and `--` subtracts 1. Each comes in two forms that differ in **what value the expression gives**:

```cpp
#include <iostream>

int main() {
    int a = 5;
    int b = a++;
    std::cout << "after b = a++: a=" << a << " b=" << b << "\n";
    int c = 5;
    int d = ++c;
    std::cout << "after d = ++c: c=" << c << " d=" << d << "\n";
    int lives = 3;
    lives--;
    std::cout << "lives: " << lives << "\n";
    return 0;
}
```

```text
after b = a++: a=6 b=5
after d = ++c: c=6 d=6
lives: 2
```

- **Postfix** `a++` increases `a` but gives the **old** value.
- **Prefix** `++c` increases `c` and gives the **new** value.

When used on its own line (`i++;` or `++i;`) both do the same thing. Avoid using `++` on a variable more than once in the same expression, such as `i++ + i++`; the result can be undefined.

## Comparison operators

Comparisons give a `bool`:

```cpp
#include <iostream>

int main() {
    int score = 72;
    std::cout << std::boolalpha;
    std::cout << (score == 72) << " " << (score != 72) << "\n";
    std::cout << (score > 50) << " " << (score < 50) << "\n";
    std::cout << (score >= 72) << " " << (score <= 71) << "\n";
    return 0;
}
```

```text
true false
true false
true false
```

The parentheses around each comparison are needed here because `<<` has higher precedence than `==`.

### = versus ==

`=` **assigns**, `==` **compares**. Mixing them up is one of the most common C++ bugs, because `if (x = 5)` is legal: it stores 5 in `x`, and the condition is then true:

```cpp-error
#include <iostream>

int main() {
    int x = 0;
    if (x = 5) {  // assignment, not comparison!
        std::cout << "always runs\n";
    }
    return 0;
}
```

With `-Wall` the compiler warns ("suggest parentheses around assignment used as truth value"), and with `-Werror` it refuses to compile, as here. Another reason to always turn warnings on.

### Comparing doubles

Because of rounding, compare floating-point results with a tolerance instead of `==`:

```cpp
#include <cmath>
#include <iostream>

int main() {
    double a = 0.1 + 0.2;
    std::cout << std::boolalpha;
    std::cout << (a == 0.3) << "\n";
    std::cout << (std::abs(a - 0.3) < 1e-9) << "\n";
    return 0;
}
```

```text
false
true
```

## Logical operators

`&&` (and), `||` (or) and `!` (not) combine conditions:

```cpp
#include <iostream>

int main() {
    int age = 25;
    bool has_ticket = true;
    std::cout << std::boolalpha;
    std::cout << (age >= 18 && has_ticket) << "\n";
    std::cout << (age < 12 || age > 65) << "\n";
    std::cout << !has_ticket << "\n";
    return 0;
}
```

```text
true
false
false
```

You can also write `and`, `or` and `not`, which mean the same thing, but the symbols are far more common.

### Short-circuit evaluation

C++ evaluates `&&` and `||` from left to right and **stops as soon as the answer is known**. With `&&`, if the left side is false, the right side is never evaluated. This is often used to guard against errors:

```cpp
#include <iostream>

int main() {
    int count = 0;
    int total = 50;
    if (count != 0 && total / count > 10) {
        std::cout << "high average\n";
    } else {
        std::cout << "no data or low average\n";
    }
    return 0;
}
```

```text
no data or low average
```

Because `count != 0` is false, `total / count` (a division by zero, which would crash) never runs.

## The conditional operator ? :

`condition ? value_if_true : value_if_false` picks one of two values. It is handy for short choices inside an expression:

```cpp
#include <iostream>
#include <string>

int main() {
    int score = 64;
    std::string result = score >= 50 ? "pass" : "fail";
    int items = 1;
    std::cout << result << "\n";
    std::cout << items << (items == 1 ? " item" : " items") << "\n";
    return 0;
}
```

```text
pass
1 item
```

For anything longer than a simple choice, an `if` statement is clearer.

## Precedence: which operator goes first

Like in maths, `*`, `/` and `%` are applied before `+` and `-`. The most important levels, from highest to lowest:

| Level | Operators |
|---|---|
| 1 | `++` `--` (postfix), function calls, `[]` |
| 2 | `++` `--` (prefix), `!`, unary `-` |
| 3 | `*` `/` `%` |
| 4 | `+` `-` |
| 5 | `<<` `>>` |
| 6 | `<` `<=` `>` `>=` |
| 7 | `==` `!=` |
| 8 | `&&` |
| 9 | `||` |
| 10 | `? :`, `=`, `+=` and other assignments |

```cpp
#include <iostream>

int main() {
    std::cout << 2 + 3 * 4 << "\n";
    std::cout << (2 + 3) * 4 << "\n";
    std::cout << 20 - 10 - 5 << "\n";
    std::cout << 100 / 10 / 5 << "\n";
    return 0;
}
```

```text
14
20
5
2
```

Operators at the same level mostly work left to right. When in doubt, add parentheses: they cost nothing and make the intention obvious.

## Bitwise operators (a preview)

`&`, `|`, `^`, `~`, `<<` and `>>` also work on the individual bits of integers. They are used for flags, low-level code and performance tricks:

```cpp
#include <iostream>

int main() {
    unsigned int flags = 0b0101;
    std::cout << (flags & 0b0100) << " " << (flags | 0b0010) << " " << (1u << 4) << "\n";
    return 0;
}
```

```text
4 7 16
```

Note that `&` and `|` are **not** the same as `&&` and `||`. Using `&` in a condition skips short-circuiting and can give surprising results.

## Common mistakes

- **`=` instead of `==`** in conditions.
- **Integer division** when a decimal result was expected.
- **Confusing `&&` / `||` with `&` / `|`.**
- **Using `++` twice on one variable** in an expression.
- **Missing parentheses** when printing comparisons with `<<`, or when precedence is unclear.

## Summary

- Arithmetic: `+ - * / %`; integer `/` truncates toward zero and `%` gives the remainder.
- Compound assignment (`+=`, `-=`...) and `++`/`--` update variables; postfix gives the old value, prefix the new.
- Comparisons give `bool`; use `==` to compare and a tolerance for doubles.
- `&&`, `||` and `!` combine conditions and short-circuit.
- `? :` chooses between two values; use parentheses when precedence is unclear.
