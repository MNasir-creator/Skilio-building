---
title: Exceptions and error handling
summary: Signal errors with throw, handle them with try and catch, use the standard exception types, write your own, clean up safely with RAII, and choose between exceptions, error codes and optional results.
chapter: Advanced C++
minutes: 12
quiz:
  - q: "What happens when an exception is thrown and nothing catches it?"
    kind: single
    options: ["It is ignored", "The program terminates", "The function returns 0"]
    correct: [1]
    explain: "std::terminate ends the program."
  - q: "How should you catch exceptions?"
    kind: single
    options: ["By value: catch (std::exception e)", "By const reference: catch (const std::exception& e)", "By pointer"]
    correct: [1]
    explain: "By reference avoids copying and slicing derived exception types."
  - q: "In which order should catch blocks for std::exception and std::invalid_argument appear?"
    kind: single
    options: ["std::exception first", "std::invalid_argument (more specific) first", "It does not matter"]
    correct: [1]
    explain: "The first matching handler wins, so specific types must come before general ones."
  - q: "What does `what()` return?"
    kind: single
    options: ["The line number", "A description of the error", "The exception type"]
    correct: [1]
    explain: "what() gives the message passed when the exception was created."
  - q: "When are exceptions a poor fit?"
    kind: single
    options: ["For errors that cannot be handled locally", "For ordinary, expected outcomes such as 'item not found'", "For constructor failures"]
    correct: [1]
    explain: "Expected outcomes are better returned as values, e.g. std::optional."
---
Things go wrong in real programs: a file is missing, a user types letters where a number belongs, a network request times out, a calculation receives invalid input. The code that **detects** a problem is often not the code that knows how to **handle** it: a function deep inside a library notices a malformed date, but only the user interface knows to show "please re-enter the date". **Exceptions** connect the two. A function **throws** an exception to signal an error, and code further up the call chain **catches** it and decides what to do.

## throw, try and catch

```cpp
#include <iostream>
#include <stdexcept>

double safe_divide(double a, double b) {
    if (b == 0) {
        throw std::invalid_argument("division by zero");
    }
    return a / b;
}

int main() {
    try {
        std::cout << safe_divide(10, 4) << "\n";
        std::cout << safe_divide(1, 0) << "\n";
        std::cout << "this line is skipped\n";
    } catch (const std::invalid_argument& e) {
        std::cout << "error: " << e.what() << "\n";
    }
    std::cout << "program continues\n";
    return 0;
}
```

```text
2.5
error: division by zero
program continues
```

- `throw` creates an exception object and **immediately** leaves the current function, and every function above it, until a matching `catch` is found.
- Code in the `try` block after the failing call is **skipped**.
- `catch (const std::invalid_argument& e)` handles that type of exception; `e.what()` returns its message.
- After the `catch` block, the program continues normally.

If no `catch` matches anywhere, the program **terminates**.

## Exceptions travel up the call stack

The throw can happen several function calls deep; each function is exited in turn, and its local objects are destroyed properly on the way:

```cpp
#include <iostream>
#include <stdexcept>
#include <string>
#include <utility>

int parse_age(const std::string& text) {
    int age = std::stoi(text);
    if (age < 0 || age > 150) {
        throw std::out_of_range("age " + std::to_string(age) + " is not realistic");
    }
    return age;
}

void register_user(const std::string& name, const std::string& age_text) {
    int age = parse_age(age_text);
    std::cout << "registered " << name << ", " << age << "\n";
}

int main() {
    for (auto [name, age] : {std::pair{"Amina", "19"}, std::pair{"Bilal", "abc"}, std::pair{"Chen", "300"}}) {
        try {
            register_user(name, age);
        } catch (const std::invalid_argument&) {
            std::cout << name << ": age must be a number\n";
        } catch (const std::out_of_range& e) {
            std::cout << name << ": " << e.what() << "\n";
        }
    }
    return 0;
}
```

```text
registered Amina, 19
Bilal: age must be a number
Chen: age 300 is not realistic
```

`std::stoi("abc")` throws `std::invalid_argument` from inside the library; `parse_age` throws `std::out_of_range` itself. Neither `parse_age` nor `register_user` handles errors: they just report them. `main` decides what each error means to the user.

## Standard exception types

The standard library defines a hierarchy of exception classes in `<stdexcept>`, all derived from `std::exception`:

| Type | Meaning |
|---|---|
| `std::invalid_argument` | an argument has an unacceptable value |
| `std::out_of_range` | an index or value is outside the allowed range (`vector::at`) |
| `std::length_error` | something would become too long |
| `std::runtime_error` | an error only detectable while running (file, network...) |
| `std::logic_error` | a mistake in program logic (base of invalid_argument, out_of_range) |
| `std::bad_alloc` | memory allocation failed |

Use the one that fits, or derive your own (below).

## Several catch blocks

`catch` blocks are tried **in order**, and the first match wins. Put specific types **before** general ones, and catch by `const&`:

```cpp
#include <iostream>
#include <stdexcept>
#include <vector>

void risky(int choice) {
    std::vector<int> v = {1, 2, 3};
    if (choice == 1) v.at(10);
    if (choice == 2) throw std::runtime_error("network down");
    if (choice == 3) throw 42;
}

int main() {
    for (int choice = 1; choice <= 3; choice++) {
        try {
            risky(choice);
        } catch (const std::out_of_range& e) {
            std::cout << "range problem\n";
        } catch (const std::exception& e) {
            std::cout << "general problem: " << e.what() << "\n";
        } catch (...) {
            std::cout << "something unknown was thrown\n";
        }
    }
    return 0;
}
```

```text
range problem
general problem: network down
something unknown was thrown
```

- `catch (const std::exception& e)` catches every standard exception, since they all derive from it.
- `catch (...)` catches anything at all, even non-exception values like `42`. Use it sparingly, typically as a last resort in `main`.

## Your own exception types

Deriving from a standard exception lets callers catch your errors specifically, and lets you attach extra information:

```cpp
#include <iostream>
#include <stdexcept>
#include <string>

class InsufficientFunds : public std::runtime_error {
public:
    InsufficientFunds(double balance, double requested)
        : std::runtime_error("insufficient funds"), shortfall_(requested - balance) {}
    double shortfall() const { return shortfall_; }
private:
    double shortfall_;
};

class Account {
public:
    explicit Account(double balance) : balance_(balance) {}
    void withdraw(double amount) {
        if (amount > balance_) throw InsufficientFunds(balance_, amount);
        balance_ -= amount;
    }
    double balance() const { return balance_; }
private:
    double balance_;
};

int main() {
    Account acc(100);
    try {
        acc.withdraw(30);
        acc.withdraw(120);
    } catch (const InsufficientFunds& e) {
        std::cout << e.what() << ": short by " << e.shortfall() << "\n";
    }
    std::cout << "balance: " << acc.balance() << "\n";
    return 0;
}
```

```text
insufficient funds: short by 50
balance: 70
```

The failed withdrawal did not change the balance: `withdraw` checks before modifying anything. Leaving an object unchanged when an operation fails is called the **strong exception guarantee**, a good goal for your classes.

## RAII keeps exceptions safe

When an exception leaves a function, the destructors of all its local objects run. That is why RAII types (strings, vectors, file streams, smart pointers) never leak, even when errors happen. Raw `new`/`delete` code, by contrast, skips its `delete` and leaks. This is one more reason to let objects own resources:

```cpp
#include <iostream>
#include <memory>
#include <stdexcept>

struct Resource {
    Resource() { std::cout << "acquired\n"; }
    ~Resource() { std::cout << "released\n"; }
};

void process() {
    auto r = std::make_unique<Resource>();
    throw std::runtime_error("failed halfway");
}

int main() {
    try {
        process();
    } catch (const std::exception& e) {
        std::cout << "caught: " << e.what() << "\n";
    }
    return 0;
}
```

```text
acquired
released
caught: failed halfway
```

The resource was released before the `catch` block ran.

## noexcept

Marking a function `noexcept` promises it will never throw. Destructors are `noexcept` by default, and move operations should be too, which lets containers like `std::vector` move elements safely and quickly. If a `noexcept` function does throw, the program terminates.

## When to use exceptions

Exceptions are for **exceptional** situations: errors that the current function cannot sensibly handle and that do not happen in normal operation. For expected outcomes, return a value instead:

| Situation | Approach |
|---|---|
| Invalid argument, broken file, failed allocation, violated rule | throw an exception |
| "Not found" or "no result" is a normal answer | return `std::optional` (modern C++ page) |
| A yes/no outcome | return `bool` |
| Performance-critical code that cannot afford exceptions (some games, embedded) | error codes or `std::expected` (C++23) |

## Common mistakes

- **Catching by value**, which copies and can slice derived exceptions; catch by `const&`.
- **General catch blocks before specific ones**, which hide the specific handlers.
- **Swallowing errors** with an empty `catch (...) {}`.
- **Using exceptions for normal control flow** such as ending a loop.
- **Throwing from destructors.**

## Summary

- `throw` signals an error; `try` / `catch` handles it further up the call chain.
- Standard exceptions in `<stdexcept>` derive from `std::exception`; `what()` gives the message.
- Order `catch` blocks from specific to general and catch by `const&`; `catch (...)` catches anything.
- Derive your own exception types to carry extra information.
- RAII objects are cleaned up automatically during exceptions; use exceptions for genuine errors, return values for expected outcomes.
