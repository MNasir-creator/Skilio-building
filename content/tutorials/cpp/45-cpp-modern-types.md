---
title: optional, variant, any and span
summary: Represent "maybe a value" with std::optional, "one of several types" with std::variant and std::visit, view contiguous data with std::span, and know when std::any is appropriate.
chapter: Advanced C++
minutes: 11
quiz:
  - q: "What does std::optional<int> represent?"
    kind: single
    options: ["A list of ints", "Either an int or no value at all", "An int that cannot change"]
    correct: [1]
    explain: "It is a clean way to say 'there may be no result'."
  - q: "How do you get a value from an optional, with a fallback if it is empty?"
    kind: single
    options: ["opt.get()", "opt.value_or(fallback)", "opt[0]"]
    correct: [1]
    explain: "value_or returns the value or the fallback; value() throws if empty."
  - q: "What can a std::variant<int, std::string> hold?"
    kind: single
    options: ["Both an int and a string at once", "Exactly one of them at a time", "Any type"]
    correct: [1]
    explain: "It is a type-safe union; std::visit handles each alternative."
  - q: "What is std::span<const int> useful for?"
    kind: single
    options: ["Owning an array", "Viewing a contiguous sequence (array, vector) without copying, in one function signature", "Sorting"]
    correct: [1]
    explain: "A span is a non-owning view of contiguous elements."
---
Modern C++ (C++17 and C++20) added several small "vocabulary types" that express common ideas precisely and safely. Before them, programmers used special values such as `-1` for "not found", unions for "one of several types", and pointer-plus-size pairs for arrays, all of which invite bugs. This page introduces the replacements: `std::optional`, `std::variant`, `std::span` and, briefly, `std::any`.

## std::optional: maybe a value

`std::optional<T>` holds either a `T` or **nothing**. It is the right return type for functions that may legitimately have no answer:

```cpp
#include <iostream>
#include <optional>
#include <string>
#include <vector>

struct User {
    int id;
    std::string name;
};

std::optional<User> find_user(const std::vector<User>& users, int id) {
    for (const User& u : users) {
        if (u.id == id) return u;
    }
    return std::nullopt;
}

int main() {
    std::vector<User> users = {{1, "Amina"}, {2, "Bilal"}};
    for (int id : {2, 7}) {
        if (auto user = find_user(users, id)) {
            std::cout << "found " << user->name << "\n";
        } else {
            std::cout << "no user with id " << id << "\n";
        }
    }
    return 0;
}
```

```text
found Bilal
no user with id 7
```

- Return the value directly, or `std::nullopt` for "nothing".
- An optional converts to `true` when it holds a value, so `if (auto user = ...)` tests and names it in one step.
- `user->name` and `*user` access the value, like a pointer.

Compare the alternatives: returning `-1` only works for numbers and is easy to forget to check; returning a pointer raises questions about who owns the object; throwing an exception is heavy for a normal "not found" outcome.

### Reading values safely

```cpp
#include <iostream>
#include <optional>
#include <stdexcept>
#include <string>

std::optional<int> parse_int(const std::string& text) {
    try {
        std::size_t used = 0;
        int value = std::stoi(text, &used);
        if (used != text.size()) return std::nullopt;
        return value;
    } catch (const std::exception&) {
        return std::nullopt;
    }
}

int main() {
    std::cout << parse_int("42").value_or(0) << " " << parse_int("4x2").value_or(0) << "\n";
    std::optional<int> empty = parse_int("abc");
    std::cout << std::boolalpha << empty.has_value() << "\n";
    try {
        std::cout << empty.value() << "\n";
    } catch (const std::bad_optional_access&) {
        std::cout << "value() on an empty optional throws\n";
    }
    return 0;
}
```

```text
42 0
false
value() on an empty optional throws
```

| Access | When empty |
|---|---|
| `value_or(x)` | returns `x` |
| `value()` | throws `std::bad_optional_access` |
| `*opt`, `opt->member` | undefined behaviour: check first |
| `has_value()` / `if (opt)` | tells you which case you are in |

Optionals also make good members for genuinely optional data, such as a middle name or an end date that may not be set yet.

## std::variant: one of several types

A `std::variant<A, B, C>` holds a value of **exactly one** of the listed types at a time, and always knows which. It is a type-safe replacement for C unions, and a lightweight alternative to inheritance when the set of types is fixed:

```cpp
#include <iostream>
#include <string>
#include <variant>

int main() {
    std::variant<int, double, std::string> setting = 42;
    std::cout << std::boolalpha << "holds int: " << std::holds_alternative<int>(setting) << "\n";
    setting = std::string("dark");
    std::cout << "index: " << setting.index() << ", value: " << std::get<std::string>(setting) << "\n";
    if (auto* d = std::get_if<double>(&setting)) {
        std::cout << "a double: " << *d << "\n";
    } else {
        std::cout << "not a double\n";
    }
    return 0;
}
```

```text
holds int: true
index: 2, value: dark
not a double
```

`std::get<T>` reads the value (throwing `std::bad_variant_access` if the type is wrong); `std::get_if` returns a pointer or `nullptr`, which is safer to test.

### std::visit: handling every alternative

`std::visit` calls a function with whatever the variant currently holds. With a generic lambda, or an "overloaded" set of lambdas, you handle every type, and the compiler checks that none is forgotten:

```cpp
#include <cmath>
#include <iostream>
#include <numbers>
#include <variant>
#include <vector>

struct Circle { double r; };
struct Rect { double w, h; };
struct Triangle { double base, height; };

using Shape = std::variant<Circle, Rect, Triangle>;

template <typename... Fs>
struct overloaded : Fs... { using Fs::operator()...; };

double area(const Shape& s) {
    return std::visit(overloaded{
        [](const Circle& c) { return std::numbers::pi * c.r * c.r; },
        [](const Rect& r) { return r.w * r.h; },
        [](const Triangle& t) { return t.base * t.height / 2; },
    }, s);
}

int main() {
    std::vector<Shape> shapes = {Circle{1}, Rect{3, 4}, Triangle{6, 2}};
    double total = 0;
    for (const Shape& s : shapes) total += area(s);
    std::cout << "total area: " << std::round(total * 100) / 100 << "\n";
    return 0;
}
```

```text
total area: 21.14
```

The small `overloaded` helper combines several lambdas into one object, a well-known pattern. Compared with the polymorphism page:

- **Variant**: a fixed, known set of types; values stored directly (no pointers or heap); adding a new **operation** is easy (one more `visit`).
- **Virtual functions**: an open set of types; adding a new **type** is easy, but each object lives behind a pointer.

## std::span: a view of contiguous data

A function that reads a sequence of elements shouldn't care whether they live in a `std::vector`, a `std::array` or a built-in array. `std::span` (C++20) is a lightweight, non-owning **view** of contiguous elements, covering all three:

```cpp
#include <array>
#include <iostream>
#include <span>
#include <vector>

double average(std::span<const double> values) {
    if (values.empty()) return 0.0;
    double sum = 0;
    for (double v : values) sum += v;
    return sum / static_cast<double>(values.size());
}

void scale(std::span<double> values, double factor) {
    for (double& v : values) v *= factor;
}

int main() {
    std::vector<double> week = {20, 22, 21, 25, 24, 19, 18};
    std::array<double, 3> trio = {1, 2, 3};
    double raw[] = {10, 30};
    std::cout << average(week) << " " << average(trio) << " " << average(raw) << "\n";
    std::cout << "weekend: " << average(std::span(week).last(2)) << "\n";
    scale(trio, 10);
    std::cout << trio[0] << " " << trio[2] << "\n";
    return 0;
}
```

```text
21.2857 2 20
weekend: 18.5
10 30
```

- `std::span<const double>` reads; `std::span<double>` can change the elements.
- `first(n)`, `last(n)` and `subspan(offset, count)` view parts without copying.
- A span does not own its data, so, like `std::string_view`, it must not outlive what it points to.

## std::any: any type at all

`std::any` can hold a value of **any** type, checked at run time with `std::any_cast`:

```cpp
#include <any>
#include <iostream>
#include <string>

int main() {
    std::any box = 42;
    box = std::string("now a string");
    if (auto* s = std::any_cast<std::string>(&box)) {
        std::cout << *s << "\n";
    }
    std::cout << std::boolalpha << box.has_value() << "\n";
    return 0;
}
```

```text
now a string
true
```

It is rarely the right tool: a `variant` (fixed set of types) or a template is almost always clearer and safer. `std::any` appears mainly in plug-in systems and generic property stores.

## Quick guide

| You want to say | Use |
|---|---|
| "There may be no value" | `std::optional<T>` |
| "One of these specific types" | `std::variant<A, B, C>` + `std::visit` |
| "A sequence of elements I only look at" | `std::span<const T>` |
| "Text I only look at" | `std::string_view` |
| "Absolutely any type" | `std::any` (rarely) |

## Common mistakes

- **Dereferencing an empty optional** with `*` instead of checking first or using `value_or`.
- **Using special values** like `-1` or `""` where `std::optional` says it clearly.
- **`std::get` with the wrong type** on a variant: test with `holds_alternative` or use `get_if` / `visit`.
- **Keeping a span or string_view** after the underlying data is gone.
- **Reaching for `std::any`** when a variant or template would do.

## Summary

- `std::optional<T>` holds a value or `std::nullopt`; test it with `if`, read it with `*`, `->` or `value_or`.
- `std::variant<A, B, C>` holds exactly one of several types; `std::visit` handles each alternative safely.
- `std::span<T>` views vectors, arrays and built-in arrays without copying.
- `std::any` holds any type, checked at run time; prefer variant or templates.
- These types replace error-prone conventions with precise, compiler-checked meaning.
