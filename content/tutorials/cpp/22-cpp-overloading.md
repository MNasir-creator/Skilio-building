---
title: Function overloading
summary: Give several functions the same name with different parameter lists, understand how C++ picks the right one, avoid ambiguous calls, and know when templates or default arguments fit better.
chapter: Functions
minutes: 9
quiz:
  - q: "What makes two overloads different?"
    kind: single
    options: ["Their return types", "Their parameter lists (number or types of parameters)", "Their bodies"]
    correct: [1]
    explain: "The compiler chooses by the arguments; return type alone is not enough."
  - q: "Given print(int) and print(double), which is called by print(3.5f)?"
    kind: single
    options: ["print(int)", "print(double)", "A compile error"]
    correct: [1]
    explain: "float to double is a promotion, a better match than converting to int."
  - q: "What is an ambiguous call?"
    kind: single
    options: ["A call with no arguments", "A call where two overloads match equally well, so the compiler refuses", "A call to a missing function"]
    correct: [1]
    explain: "The compiler cannot choose, so it reports an error."
  - q: "Can two overloads differ only in return type?"
    kind: single
    options: ["Yes", "No"]
    correct: [1]
    explain: "int f() and double f() cannot both exist."
---
Sometimes the same idea applies to different kinds of input: printing an `int`, a `double` or a `std::string`; computing the area of a circle or a rectangle; finding the largest of two or three values. In C++ you can give all these functions the **same name**, as long as their **parameter lists differ**. This is called **overloading**, and the compiler picks the right version for each call from the arguments you pass.

## A first example

```cpp
#include <iostream>
#include <string>

void describe(int value) {
    std::cout << "an int: " << value << "\n";
}

void describe(double value) {
    std::cout << "a double: " << value << "\n";
}

void describe(const std::string& value) {
    std::cout << "a string of " << value.size() << " characters\n";
}

int main() {
    describe(42);
    describe(3.14);
    describe(std::string("hello"));
    return 0;
}
```

```text
an int: 42
a double: 3.14
a string of 5 characters
```

The three functions share a name, but each has a different parameter type, so each call matches exactly one of them. The standard library uses overloading everywhere; `std::abs`, `std::to_string` and the `<<` operator of `cout` all have versions for many types.

## Different numbers of parameters

Overloads can also differ in how many parameters they take:

```cpp
#include <cmath>
#include <iostream>
#include <numbers>

double area(double radius) {
    return std::numbers::pi * radius * radius;
}

double area(double width, double height) {
    return width * height;
}

double area(double a, double b, double c) {
    double s = (a + b + c) / 2;
    return std::sqrt(s * (s - a) * (s - b) * (s - c));
}

int main() {
    std::cout << "circle: " << area(1.0) << "\n";
    std::cout << "rectangle: " << area(3.0, 4.0) << "\n";
    std::cout << "triangle: " << area(3.0, 4.0, 5.0) << "\n";
    return 0;
}
```

```text
circle: 3.14159
rectangle: 12
triangle: 6
```

The triangle version uses Heron's formula, which needs `std::sqrt` from `<cmath>`.

## What counts as different

Overloads must differ in the **number** or **types** of their parameters. These do **not** count:

- the **return type** alone: `int parse(std::string)` and `double parse(std::string)` cannot coexist, because the call `parse(s)` gives no way to choose;
- parameter **names**: `area(double w, double h)` and `area(double x, double y)` are the same function;
- top-level `const` on a value parameter: `f(int)` and `f(const int)` are the same.

```cpp-error
int parse(const char* text) { return 0; }
double parse(const char* text) { return 0.0; }  // error: differs only in return type

int main() {
    return parse("1");
}
```

## How the compiler chooses

For each call, the compiler ranks the overloads by how well the arguments match:

1. **Exact match** (or trivial changes such as adding `const`).
2. **Promotion**, such as `char` to `int` or `float` to `double`.
3. **Standard conversion**, such as `int` to `double` or `double` to `int`.
4. **User-defined conversion**, such as a string literal to `std::string`.

The best match wins:

```cpp
#include <iostream>

void show(int)    { std::cout << "int version\n"; }
void show(double) { std::cout << "double version\n"; }

int main() {
    show(5);
    show(5.0);
    show('A');
    show(2.5f);
    return 0;
}
```

```text
int version
double version
int version
double version
```

`'A'` promotes to `int`, and `2.5f` (a `float`) promotes to `double`.

### Ambiguous calls

If two overloads match **equally** well, the compiler refuses to guess:

```cpp-error
void show(int) {}
void show(double) {}

int main() {
    long big = 5;
    show(big);  // error: long -> int and long -> double are both conversions
    return 0;
}
```

Fix it by converting explicitly (`show(static_cast<int>(big))`) or by adding an overload for `long`.

## Overloading with references and const

A function can be overloaded on `const&` versus `&`, letting it behave differently for values that may or may not be changed. A more everyday case is accepting different kinds of collection:

```cpp
#include <iostream>
#include <string>
#include <vector>

double total(const std::vector<double>& values) {
    double sum = 0;
    for (double v : values) sum += v;
    return sum;
}

int total(const std::vector<int>& values) {
    int sum = 0;
    for (int v : values) sum += v;
    return sum;
}

int main() {
    std::vector<int> counts = {3, 4, 5};
    std::vector<double> prices = {1.5, 2.25};
    std::cout << total(counts) << " " << total(prices) << "\n";
    return 0;
}
```

```text
12 3.75
```

Notice that the two bodies are almost identical. When overloads repeat the same logic for different types, a **template** (templates page) writes it once for all types.

## Overloading or default arguments?

Both let callers leave things out. Use **default arguments** when the behaviour is the same and only a value changes; use **overloading** when different inputs need genuinely different code:

```cpp
#include <iostream>
#include <string>

std::string pad(const std::string& text, std::size_t width, char fill = ' ') {
    if (text.size() >= width) return text;
    return text + std::string(width - text.size(), fill);
}

std::string pad(int number, std::size_t width) {
    std::string digits = std::to_string(number);
    if (digits.size() >= width) return digits;
    return std::string(width - digits.size(), '0') + digits;
}

int main() {
    std::cout << "[" << pad("ab", 5) << "] [" << pad("ab", 5, '.') << "] [" << pad(42, 5) << "]\n";
    return 0;
}
```

```text
[ab   ] [ab...] [00042]
```

Text is padded on the right with any character (a default argument); numbers get leading zeros (a separate overload, because the logic differs).

## Common mistakes

- **Overloads that differ only in return type.**
- **Ambiguous calls** with types that convert equally well to several overloads.
- **Overloads with surprising behaviour**: functions sharing a name should do the same kind of thing.
- **Copy-pasting the same body** for many types instead of using a template.
- **Mixing overloads and default arguments** so that two versions can match the same call.

## Summary

- Overloaded functions share a name but differ in the number or types of parameters.
- The compiler picks the best match: exact, then promotion, then conversion.
- Return type, parameter names and top-level `const` do not distinguish overloads.
- Equally good matches cause an ambiguity error; convert explicitly to resolve it.
- Use default arguments for optional values, overloads for different logic, and templates for the same logic on many types.
