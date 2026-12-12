---
title: Constants - const, constexpr and auto
summary: Make values unchangeable with const, compute values at compile time with constexpr, avoid magic numbers, and use auto and type aliases sensibly.
chapter: Basics
minutes: 9
quiz:
  - q: "What happens if you assign to a const variable after it is created?"
    kind: single
    options: ["The value changes", "The program compiles but crashes", "A compile error"]
    correct: [2]
    explain: "const values are read-only; the compiler rejects any change."
  - q: "What is special about constexpr?"
    kind: single
    options: ["The value is worked out while compiling", "The value is stored in a file", "It makes a variable global"]
    correct: [0]
    explain: "constexpr values and functions can be evaluated at compile time."
  - q: "What is a magic number?"
    kind: single
    options: ["A random number", "An unexplained literal in the code, such as 0.17", "A very large number"]
    correct: [1]
    explain: "Give such values a named constant like TAX_RATE."
  - q: "What does `using Score = int;` do?"
    kind: single
    options: ["Creates a variable", "Creates another name (alias) for the type int", "Includes a library"]
    correct: [1]
    explain: "Type aliases make code more readable and easier to change."
---
Some values should never change while a program runs: the number of days in a week, a tax rate, the size of a game board. Marking them as **constants** documents your intention and lets the compiler stop accidental changes. C++ has two keywords for this, `const` and `constexpr`, plus tools that make types easier to write and read: `auto` and type aliases.

## const: read-only variables

Put `const` before the type, and the variable cannot be changed after it is initialised:

```cpp
#include <iostream>

int main() {
    const double TAX_RATE = 0.17;
    const int DAYS_PER_WEEK = 7;
    double price = 50.0;
    std::cout << "With tax: " << price * (1 + TAX_RATE) << "\n";
    std::cout << "Days in 4 weeks: " << 4 * DAYS_PER_WEEK << "\n";
    return 0;
}
```

```text
With tax: 58.5
Days in 4 weeks: 28
```

Trying to change a constant is a compile error:

```cpp-error
int main() {
    const int MAX_PLAYERS = 4;
    MAX_PLAYERS = 5;  // error: assignment of read-only variable
    return 0;
}
```

A `const` must be initialised when declared, because there is no later chance to set it.

The value of a `const` can come from a calculation done while the program runs, such as user input:

```cpp
#include <iostream>

int main() {
    int hours = 3;
    const int minutes = hours * 60;
    std::cout << minutes << " minutes\n";
    return 0;
}
```

```text
180 minutes
```

### Why bother?

- **Safety:** the compiler catches accidental changes.
- **Clarity:** readers know at once the value never changes.
- **Easy updates:** change a rate or a limit in one place instead of hunting through the code.

## Avoid magic numbers

A **magic number** is an unexplained literal in the middle of code. Compare these two versions:

```cpp
#include <iostream>

int main() {
    double subtotal = 120.0;

    // hard to understand and to change
    double total1 = subtotal * 1.17 + (subtotal > 100 ? 0 : 5);

    // self-explaining
    const double TAX_RATE = 0.17;
    const double FREE_SHIPPING_FROM = 100.0;
    const double SHIPPING_FEE = 5.0;
    double shipping = subtotal > FREE_SHIPPING_FROM ? 0.0 : SHIPPING_FEE;
    double total2 = subtotal * (1 + TAX_RATE) + shipping;

    std::cout << total1 << " " << total2 << "\n";
    return 0;
}
```

```text
140.4 140.4
```

Both give the same answer, but only the second can be understood and maintained. (The `? :` is the conditional operator, covered on the operators page.)

Naming styles for constants vary: `ALL_CAPS`, `kTaxRate` (Google style) or plain `tax_rate`. Pick one and use it consistently.

## constexpr: values known while compiling

`constexpr` goes further than `const`: the value must be computable **at compile time**. The compiler works it out once, so it costs nothing when the program runs, and it can be used where C++ requires a compile-time value, such as the size of a built-in array:

```cpp
#include <iostream>

int main() {
    constexpr int ROWS = 3;
    constexpr int COLS = 4;
    constexpr int CELLS = ROWS * COLS;
    int board[CELLS] = {};
    std::cout << "Board has " << CELLS << " cells, array size "
              << sizeof(board) / sizeof(board[0]) << "\n";
    return 0;
}
```

```text
Board has 12 cells, array size 12
```

A `constexpr` variable must be initialised with a constant expression. Using a value only known while running is an error:

```cpp-error
#include <iostream>

int main() {
    int hours = 0;
    std::cin >> hours;
    constexpr int minutes = hours * 60;  // error: hours is not a constant
    return minutes;
}
```

Rule of thumb: use `constexpr` for fixed values known in advance (sizes, mathematical constants, settings), and `const` for values computed while running that should not change afterwards.

### constexpr functions

Functions can be `constexpr` too, so the compiler can run them while compiling when the inputs are constants:

```cpp
#include <iostream>

constexpr int square(int x) {
    return x * x;
}

int main() {
    constexpr int area = square(12);
    static_assert(area == 144, "square is wrong");
    int n = 5;
    std::cout << area << " " << square(n) << "\n";
    return 0;
}
```

```text
144 25
```

`static_assert` checks a condition **while compiling**: if `square` were wrong, the program would not even compile. The same function also works at run time with a normal variable.

### Built-in mathematical constants

C++20 provides precise constants in `<numbers>`:

```cpp
#include <iostream>
#include <numbers>

int main() {
    constexpr double radius = 2.0;
    constexpr double area = std::numbers::pi * radius * radius;
    std::cout << area << "\n";
    std::cout << std::numbers::e << " " << std::numbers::sqrt2 << "\n";
    return 0;
}
```

```text
12.5664
2.71828 1.41421
```

## auto revisited

`auto` lets the compiler deduce a variable's type from its initial value. It can be combined with `const`:

```cpp
#include <iostream>
#include <string>

int main() {
    const auto greeting = std::string("Welcome");
    auto count = 3;
    auto average = 7.5 / 2;
    std::cout << greeting << " " << count << " " << average << "\n";
    return 0;
}
```

```text
Welcome 3 3.75
```

Good uses of `auto`:

- when the type is long or obvious from the right-hand side (you will see this with iterators and lambdas);
- in loops over containers.

Avoid it when the type matters to the reader and is not obvious, for example `auto x = compute();` hides what `x` is.

## Type aliases

`using` gives a new name to an existing type. It makes code more meaningful and easier to change later:

```cpp
#include <cstdint>
#include <iostream>
#include <string>

using Score = int;
using UserId = std::int64_t;
using Name = std::string;

int main() {
    UserId id = 1'234'567'890'123;
    Name player = "Chen";
    Score best = 980;
    std::cout << id << " " << player << " " << best << "\n";
    return 0;
}
```

```text
1234567890123 Chen 980
```

If scores later need decimals, you change one line (`using Score = double;`). You may also see the older `typedef int Score;`, which means the same.

## Enumerations as named constants

For a fixed set of related options, such as difficulty levels, an **enumeration** is better than separate integer constants:

```cpp
#include <iostream>

enum class Difficulty { Easy, Normal, Hard };

int main() {
    Difficulty level = Difficulty::Hard;
    if (level == Difficulty::Hard) {
        std::cout << "Good luck!\n";
    }
    return 0;
}
```

```text
Good luck!
```

Enumerations get their own page in the object-oriented chapter.

## Common mistakes

- **Leaving numbers unexplained** in the middle of formulas.
- **Forgetting to initialise a `const`.**
- **Using `constexpr` with run-time values**, which does not compile; use `const`.
- **Overusing `auto`** where the type helps readers.
- **Global variables instead of constants**: shared changeable globals make programs hard to follow; shared constants are fine.

## Summary

- `const` makes a variable read-only after initialisation.
- `constexpr` values and functions are evaluated at compile time; `static_assert` checks conditions while compiling.
- Replace magic numbers with named constants.
- `<numbers>` provides `std::numbers::pi` and other constants.
- `auto` deduces types; `using Alias = Type;` names types; `enum class` names a set of options.
