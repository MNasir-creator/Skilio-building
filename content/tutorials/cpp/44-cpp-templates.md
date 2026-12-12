---
title: Templates - generic code
summary: Write functions and classes that work for any type with templates, let the compiler deduce types, constrain templates with C++20 concepts, use several type parameters and non-type parameters, and understand how the standard library is built.
chapter: Advanced C++
minutes: 12
quiz:
  - q: "What does `template <typename T> T biggest(T a, T b)` define?"
    kind: single
    options: ["A function only for int", "A blueprint for a function that works with any type T", "A class"]
    correct: [1]
    explain: "The compiler generates a version for each type you use."
  - q: "When does the compiler create the code for a template?"
    kind: single
    options: ["Once, for all types", "When the template is used with a specific type (instantiation)", "At run time"]
    correct: [1]
    explain: "Each type used gets its own compiled version."
  - q: "What do C++20 concepts add?"
    kind: single
    options: ["Faster code", "Requirements on template types, giving clear errors for unsuitable types", "Multiple inheritance"]
    correct: [1]
    explain: "e.g. template <std::integral T> accepts only integer types."
  - q: "What is std::vector<int>?"
    kind: single
    options: ["A built-in type", "The class template std::vector instantiated with int", "A function"]
    correct: [1]
    explain: "Most standard containers and algorithms are templates."
---
You have used templates since the vectors page: `std::vector<int>`, `std::vector<std::string>` and `std::map<std::string, double>` are all made from **class templates**, and `std::sort` and `std::max` are **function templates**. A template is a **blueprint**: you write the code once, with a placeholder for the type, and the compiler generates a specific version for each type you actually use. This page shows how to write your own templates, so you can avoid copy-pasting the same logic for `int`, `double` and `std::string`.

## Function templates

Without templates, the same logic must be repeated for each type (the overloading page showed this). With a template, it is written once:

```cpp
#include <iostream>
#include <string>

template <typename T>
T biggest(T a, T b) {
    return a > b ? a : b;
}

int main() {
    std::cout << biggest(3, 8) << "\n";
    std::cout << biggest(2.5, 1.75) << "\n";
    std::cout << biggest(std::string("pear"), std::string("apple")) << "\n";
    std::cout << biggest<double>(3, 4.5) << "\n";
    return 0;
}
```

```text
8
2.5
pear
4.5
```

- `template <typename T>` introduces a **type parameter** `T` (`class T` means the same).
- When you call `biggest(3, 8)`, the compiler **deduces** `T = int` and generates an `int` version. Each type used produces its own version: this is called **instantiation**.
- When deduction is ambiguous, as with `3` and `4.5` (int and double), name the type explicitly: `biggest<double>(3, 4.5)`.

The template works for any type that supports what the body uses: here, `>` and copying.

## Templates on containers

Templates shine for functions over collections:

```cpp
#include <iostream>
#include <string>
#include <vector>

template <typename T>
void print_all(const std::vector<T>& items, const std::string& separator = ", ") {
    for (std::size_t i = 0; i < items.size(); i++) {
        if (i > 0) std::cout << separator;
        std::cout << items[i];
    }
    std::cout << "\n";
}

template <typename T>
T sum(const std::vector<T>& items) {
    T total{};
    for (const T& item : items) total += item;
    return total;
}

int main() {
    std::vector<int> counts = {3, 4, 5};
    std::vector<double> prices = {1.5, 2.25};
    std::vector<std::string> words = {"to", "be", "or"};
    print_all(counts);
    print_all(words, " | ");
    std::cout << sum(counts) << " " << sum(prices) << " " << sum(words) << "\n";
    return 0;
}
```

```text
3, 4, 5
to | be | or
12 3.75 tobeor
```

`T total{};` creates a "zero" of whatever type `T` is: `0` for numbers, an empty string for strings. Because strings support `+=`, `sum` even concatenates words.

## Errors and concepts

If you use a template with a type that does not support what the body needs, the compiler reports an error, often a long and confusing one from deep inside the template. C++20 **concepts** state the requirements up front, so the error is short and clear:

```cpp
#include <concepts>
#include <iostream>

template <std::integral T>
bool is_even(T n) {
    return n % 2 == 0;
}

template <typename T>
    requires std::floating_point<T>
T average(T a, T b) {
    return (a + b) / 2;
}

int main() {
    std::cout << std::boolalpha << is_even(10) << " " << is_even(7L) << "\n";
    std::cout << average(3.0, 4.0) << "\n";
    // is_even(2.5);   // error: 2.5 does not satisfy std::integral
    return 0;
}
```

```text
true false
3.5
```

The standard library provides many concepts in `<concepts>`: `std::integral`, `std::floating_point`, `std::same_as`, `std::totally_ordered` and more. You can also write your own:

```cpp
#include <concepts>
#include <iostream>
#include <string>

template <typename T>
concept HasArea = requires(const T& shape) {
    { shape.area() } -> std::convertible_to<double>;
};

struct Square { double side; double area() const { return side * side; } };
struct Circle { double r; double area() const { return 3.14159 * r * r; } };

template <HasArea A, HasArea B>
bool bigger_than(const A& a, const B& b) {
    return a.area() > b.area();
}

int main() {
    std::cout << std::boolalpha << bigger_than(Square{3}, Circle{1.5}) << "\n";
    return 0;
}
```

```text
true
```

`HasArea` accepts any type with an `area()` method returning something convertible to `double`. Unlike inheritance, the types do not need a common base class. This is called **static polymorphism**: the right code is chosen at compile time, with no virtual call overhead.

### The short form: auto parameters

C++20 lets you write simple templates with `auto` parameters, optionally constrained:

```cpp
#include <concepts>
#include <iostream>

auto square(const std::integral auto& x) {
    return x * x;
}

int main() {
    std::cout << square(12) << " " << square(5LL) << "\n";
    return 0;
}
```

```text
144 25
```

## Class templates

Classes can be templates too. Here is a small fixed-capacity stack that works for any element type:

```cpp
#include <array>
#include <iostream>
#include <stdexcept>
#include <string>

template <typename T, std::size_t Capacity>
class BoundedStack {
public:
    void push(const T& value) {
        if (size_ == Capacity) throw std::length_error("stack is full");
        items_[size_++] = value;
    }
    T pop() {
        if (size_ == 0) throw std::out_of_range("stack is empty");
        return items_[--size_];
    }
    std::size_t size() const { return size_; }
    static constexpr std::size_t capacity() { return Capacity; }
private:
    std::array<T, Capacity> items_{};
    std::size_t size_ = 0;
};

int main() {
    BoundedStack<std::string, 3> undo;
    undo.push("typed");
    undo.push("deleted");
    std::cout << undo.pop() << " (" << undo.size() << "/" << undo.capacity() << " left)\n";

    BoundedStack<int, 2> numbers;
    numbers.push(1);
    numbers.push(2);
    try {
        numbers.push(3);
    } catch (const std::length_error& e) {
        std::cout << e.what() << "\n";
    }
    return 0;
}
```

```text
deleted (1/3 left)
stack is full
```

- `typename T` is the element type; `std::size_t Capacity` is a **non-type parameter**: a value known at compile time, exactly like the size in `std::array<int, 5>`.
- `BoundedStack<std::string, 3>` and `BoundedStack<int, 2>` are two completely different types generated from one template.

### Class template argument deduction

Since C++17, the compiler can often deduce a class template's arguments from the constructor:

```cpp
#include <iostream>
#include <utility>
#include <vector>

int main() {
    std::vector v = {1, 2, 3};
    std::pair p = {"answer", 42};
    std::cout << v.size() << " " << p.first << " " << p.second << "\n";
    return 0;
}
```

```text
3 answer 42
```

## Where templates live

Template code must be visible wherever it is used, because the compiler generates each version on the spot. That is why templates are written entirely in **header files** (the organising code page explains headers), and why the standard library headers contain so much code.

## Templates or virtual functions?

| Templates (static polymorphism) | Virtual functions (dynamic polymorphism) |
|---|---|
| Type chosen at compile time | Type chosen at run time |
| No call overhead; code can be inlined | Small cost per call |
| One compiled version per type (bigger programs) | One version of the code |
| Cannot store different types in one container directly | `vector<unique_ptr<Base>>` holds mixed types |

Use templates for generic algorithms and containers, virtual functions when the actual type is only known while running.

## Common mistakes

- **Copy-pasting functions for each type** instead of writing a template.
- **Unconstrained templates** that give huge error messages: add concepts.
- **Putting template definitions in a `.cpp` file**, causing "undefined reference" link errors.
- **Overusing templates** where a simple function with a fixed type would be clearer.
- **Ambiguous deduction** with mixed argument types: specify `<T>` explicitly.

## Summary

- `template <typename T>` writes a function or class once for many types; the compiler instantiates a version per type.
- Types are usually deduced from the arguments; give them explicitly when ambiguous.
- C++20 concepts (`std::integral`, `requires`, your own `concept`) constrain templates and improve errors.
- Class templates can take type and non-type parameters, like `std::array<T, N>`.
- Templates live in headers; they give compile-time polymorphism, while virtual functions give run-time polymorphism.
