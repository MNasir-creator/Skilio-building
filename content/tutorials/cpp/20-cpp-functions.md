---
title: C++ functions
summary: Write and call functions, return values, use void functions, declare functions before defining them, split programs into small reusable pieces and document what each function does.
chapter: Functions
minutes: 11
quiz:
  - q: "What does `void` mean as a return type?"
    kind: single
    options: ["The function returns an empty string", "The function returns nothing", "The function is unfinished"]
    correct: [1]
    explain: "A void function performs an action without giving back a value."
  - q: "Why might the compiler say a function was not declared, even though it exists in the file?"
    kind: single
    options: ["It is called before its definition and has no declaration above", "Functions must be in a separate file", "The function name is too long"]
    correct: [0]
    explain: "C++ reads top to bottom; add a declaration (prototype) or define the function first."
  - q: "What happens to a function's local variables when it returns?"
    kind: single
    options: ["They keep their values for next time", "They are destroyed", "They become global"]
    correct: [1]
    explain: "Unless declared static, locals are created fresh on every call."
  - q: "What does a function with return type int have to do?"
    kind: single
    options: ["Print an int", "Return an int value on every path", "Take an int parameter"]
    correct: [1]
    explain: "Falling off the end of a non-void function is undefined behaviour (except main)."
---
A **function** is a named block of code that does one job. You **define** it once and **call** it whenever you need that job done, possibly with different inputs. Functions are how programs stay manageable: instead of one enormous `main`, you build small, tested pieces such as `calculate_tax`, `print_receipt` and `is_valid_email`, and combine them. You have already used many library functions (`std::sqrt`, `std::getline`); this page shows how to write your own.

## Defining and calling a function

```cpp
#include <iostream>

int area(int width, int height) {
    return width * height;
}

int main() {
    std::cout << area(4, 5) << "\n";
    int kitchen = area(3, 4);
    int bedroom = area(4, 4);
    std::cout << "total: " << kitchen + bedroom << "\n";
    return 0;
}
```

```text
20
total: 28
```

A function definition has four parts:

1. The **return type** (`int`): the type of value the function gives back.
2. The **name** (`area`).
3. The **parameters** in parentheses (`int width, int height`): the inputs, each with a type.
4. The **body** in braces, with a `return` statement that sends the result back.

When you call `area(4, 5)`, the **arguments** 4 and 5 are copied into the parameters, the body runs, and the call is replaced by the returned value.

## void functions

A function that performs an action but returns nothing has the return type `void`:

```cpp
#include <iostream>
#include <string>

void print_banner(const std::string& title) {
    std::string line(title.size() + 4, '=');
    std::cout << line << "\n= " << title << " =\n" << line << "\n";
}

int main() {
    print_banner("Monthly Report");
    print_banner("Q4");
    return 0;
}
```

```text
==================
= Monthly Report =
==================
======
= Q4 =
======
```

A `void` function can use `return;` (with no value) to leave early.

## return ends the function

`return` immediately leaves the function. A function can have several, for example to handle special cases first:

```cpp
#include <iostream>
#include <string>

std::string grade_for(int score) {
    if (score < 0 || score > 100) {
        return "invalid";
    }
    if (score >= 90) return "A";
    if (score >= 75) return "B";
    if (score >= 50) return "C";
    return "F";
}

int main() {
    int scores[] = {95, 80, 51, 12, 140};
    for (int s : scores) {
        std::cout << s << ": " << grade_for(s) << "\n";
    }
    return 0;
}
```

```text
95: A
80: B
51: C
12: F
140: invalid
```

Every path through a non-`void` function must reach a `return`. If one does not, the behaviour is undefined, and with `-Wall` the compiler warns: "control reaches end of non-void function". (`main` is the only exception: it implicitly returns 0.)

## Functions that return bool

Functions that answer a yes/no question make conditions read like English:

```cpp
#include <iostream>

bool is_leap_year(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}

bool is_prime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() {
    for (int y : {1900, 2000, 2024, 2026}) {
        std::cout << y << (is_leap_year(y) ? " is" : " is not") << " a leap year\n";
    }
    std::cout << "primes below 30:";
    for (int n = 1; n < 30; n++) {
        if (is_prime(n)) std::cout << " " << n;
    }
    std::cout << "\n";
    return 0;
}
```

```text
1900 is not a leap year
2000 is a leap year
2024 is a leap year
2026 is not a leap year
primes below 30: 2 3 5 7 11 13 17 19 23 29
```

Naming them `is_...` or `has_...` makes the code self-explanatory: `if (is_prime(n))`.

## Declaration before use

C++ reads a file from top to bottom. A function must be **declared** before it is called. If `main` comes first, add a **declaration** (also called a **prototype**) above it: the function's header followed by a semicolon:

```cpp
#include <iostream>

double celsius_to_fahrenheit(double c);   // declaration
void print_table(int from, int to, int step);

int main() {
    print_table(0, 40, 10);
    return 0;
}

void print_table(int from, int to, int step) {
    for (int c = from; c <= to; c += step) {
        std::cout << c << " C = " << celsius_to_fahrenheit(c) << " F\n";
    }
}

double celsius_to_fahrenheit(double c) {   // definition
    return c * 9 / 5 + 32;
}
```

```text
0 C = 32 F
10 C = 50 F
20 C = 68 F
30 C = 86 F
40 C = 104 F
```

This lets you put `main` at the top, where readers see the big picture first. In larger programs, declarations go into **header files** (organising code page).

## Each call has its own variables

Parameters and local variables are created fresh for every call and destroyed when the function returns. Arguments are **copied** into the parameters by default, so changing a parameter does not change the caller's variable:

```cpp
#include <iostream>

void try_to_double(int value) {
    value *= 2;
    std::cout << "inside: " << value << "\n";
}

int main() {
    int n = 21;
    try_to_double(n);
    std::cout << "outside: " << n << "\n";
    return 0;
}
```

```text
inside: 42
outside: 21
```

To let a function change the caller's variable, or to avoid copying large objects, pass by **reference** (next page).

## Breaking a problem into functions

Good functions are short, do **one** thing, and have names that say what that thing is. Here a small receipt program is built from three functions:

```cpp
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

struct Item {
    std::string name;
    int quantity;
    double unit_price;
};

double line_total(const Item& item) {
    return item.quantity * item.unit_price;
}

double subtotal(const std::vector<Item>& items) {
    double sum = 0.0;
    for (const Item& item : items) sum += line_total(item);
    return sum;
}

void print_receipt(const std::vector<Item>& items, double tax_rate) {
    std::cout << std::fixed << std::setprecision(2);
    for (const Item& item : items) {
        std::cout << std::left << std::setw(10) << item.name << std::right
                  << std::setw(3) << item.quantity << " x " << std::setw(6) << item.unit_price
                  << " = " << std::setw(7) << line_total(item) << "\n";
    }
    double sub = subtotal(items);
    std::cout << "Subtotal: " << sub << "\nTax: " << sub * tax_rate
              << "\nTotal: " << sub * (1 + tax_rate) << "\n";
}

int main() {
    std::vector<Item> basket = {{"Notebook", 3, 4.50}, {"Pen", 10, 0.80}, {"Bag", 1, 25.00}};
    print_receipt(basket, 0.17);
    return 0;
}
```

```text
Notebook    3 x   4.50 =   13.50
Pen        10 x   0.80 =    8.00
Bag         1 x  25.00 =   25.00
Subtotal: 46.50
Tax: 7.91
Total: 54.40
```

The `struct Item` groups three values into one record (structs page). Each function is easy to understand, test and reuse on its own.

## Documenting functions

A short comment above a function should say **what** it does, what it expects and what it returns, so callers do not need to read the body:

```cpp
// Returns the number of whole weeks and remaining days in `days`.
// `days` must not be negative.
```

Clear names and parameter names often say most of this already.

## Common mistakes

- **Calling a function before it is declared.**
- **Missing `return`** on some path of a non-void function.
- **Ignoring a returned value**: `area(3, 4);` on its own line computes a result and throws it away.
- **Expecting a function to change its arguments** when they are passed by value.
- **Writing huge functions** that do many things: split them up.

## Summary

- A function has a return type, a name, parameters and a body; `return` sends a value back.
- `void` functions perform actions and return nothing.
- Every path of a non-void function must return a value.
- Declare functions before calling them, with a prototype if the definition comes later.
- Arguments are copied by default; keep functions small, focused and well named.
