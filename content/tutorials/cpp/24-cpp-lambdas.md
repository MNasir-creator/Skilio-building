---
title: Lambdas - functions without a name
summary: Write small inline functions with lambda expressions, capture variables by value or by reference, pass lambdas to algorithms, store them in std::function, and use them for custom sorting and callbacks.
chapter: Functions
minutes: 11
quiz:
  - q: "What does `[](int x) { return x * 2; }` create?"
    kind: single
    options: ["An array", "A function object that doubles its argument", "A pointer"]
    correct: [1]
    explain: "A lambda is an unnamed function you can store or pass around."
  - q: "What does `[&]` in front of a lambda mean?"
    kind: single
    options: ["Capture nothing", "Capture the variables it uses by reference", "Capture by copy"]
    correct: [1]
    explain: "& captures by reference, so the lambda sees and can change the originals."
  - q: "What does `[=]` capture?"
    kind: single
    options: ["Copies of the variables used in the body", "References", "Only global variables"]
    correct: [0]
    explain: "= captures by value at the moment the lambda is created."
  - q: "Which call sorts names by length using a lambda?"
    kind: single
    options: ["std::sort(v.begin(), v.end(), [](const std::string& a, const std::string& b) { return a.size() < b.size(); })", "std::sort(v, length)", "v.sort(size)"]
    correct: [0]
    explain: "The third argument says when a should come before b."
  - q: "Which type can hold any callable with the signature int(int)?"
    kind: single
    options: ["auto", "std::function<int(int)>", "int*"]
    correct: [1]
    explain: "std::function stores lambdas, functions and other callables of one signature."
---
A **lambda** is a small function written right where you need it, without giving it a name. Lambdas are everywhere in modern C++: they tell `std::sort` how to order things, tell `std::count_if` what to count, react to button clicks in user interfaces and run code later in callbacks. They are like Python's `lambda`, but more powerful: a C++ lambda can contain several statements and choose exactly which outside variables it may use.

## A first lambda

```cpp
#include <iostream>

int main() {
    auto square = [](int x) {
        return x * x;
    };
    std::cout << square(5) << " " << square(12) << "\n";

    auto greet = [](const char* name) {
        std::cout << "Hi, " << name << "!\n";
    };
    greet("Amina");
    return 0;
}
```

```text
25 144
Hi, Amina!
```

The parts of a lambda:

- `[]` is the **capture list**: which outside variables the lambda may use (empty here).
- `(int x)` is the parameter list, just like a function.
- `{ ... }` is the body.
- The return type is usually deduced from the `return` statement. You can state it with `-> type`: `[](int x) -> double { return x / 2.0; }`.

A lambda is an **object**, so it is stored with `auto` and called with parentheses like a function.

## Lambdas with algorithms

The real power of lambdas shows up with the standard algorithms in `<algorithm>`, which take a function telling them what to do:

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores = {72, 95, 58, 81, 49, 88};

    int passed = std::count_if(scores.begin(), scores.end(), [](int s) { return s >= 60; });
    std::cout << passed << " passed\n";

    auto first_fail = std::find_if(scores.begin(), scores.end(), [](int s) { return s < 60; });
    std::cout << "first fail: " << *first_fail << "\n";

    bool all_positive = std::all_of(scores.begin(), scores.end(), [](int s) { return s > 0; });
    std::cout << std::boolalpha << "all positive: " << all_positive << "\n";

    std::for_each(scores.begin(), scores.end(), [](int& s) { s += 5; });
    for (int s : scores) std::cout << s << " ";
    std::cout << "\n";
    return 0;
}
```

```text
4 passed
first fail: 58
all positive: true
77 100 63 86 54 93 
```

- `count_if` counts the elements for which the lambda returns true.
- `find_if` finds the first such element (the `*` reads the value at the found position, explained on the iterators page).
- `all_of`, `any_of` and `none_of` test conditions.
- `for_each` runs the lambda on every element; with `int&` it can change them.

## Custom sorting

`std::sort` normally sorts in ascending order. A lambda **comparator** decides the order: it receives two elements and returns `true` if the first should come **before** the second:

```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Player {
    std::string name;
    int score;
};

int main() {
    std::vector<Player> players = {{"Amina", 820}, {"Bilal", 950}, {"Chen", 820}, {"Dara", 700}};

    std::sort(players.begin(), players.end(), [](const Player& a, const Player& b) {
        if (a.score != b.score) return a.score > b.score;   // higher score first
        return a.name < b.name;                             // then alphabetical
    });

    for (const Player& p : players) {
        std::cout << p.name << " " << p.score << "\n";
    }

    std::vector<std::string> words = {"kiwi", "banana", "fig", "cherry"};
    std::stable_sort(words.begin(), words.end(),
                     [](const std::string& a, const std::string& b) { return a.size() < b.size(); });
    for (const auto& w : words) std::cout << w << " ";
    std::cout << "\n";
    return 0;
}
```

```text
Bilal 950
Amina 820
Chen 820
Dara 700
fig kiwi banana cherry 
```

"banana" and "cherry" have the same length. `std::sort` may put equal elements in any order, while `std::stable_sort` keeps their original order, so the second example uses it. The comparator must behave like "less than": never return `true` for two equal elements, or sorting can misbehave.

## Captures: using outside variables

A lambda cannot use local variables from the surrounding code unless it **captures** them:

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> prices = {120, 45, 300, 80, 510};
    int limit = 100;

    int over = std::count_if(prices.begin(), prices.end(), [limit](int p) { return p > limit; });
    std::cout << over << " over " << limit << "\n";

    int total = 0;
    std::for_each(prices.begin(), prices.end(), [&total](int p) { total += p; });
    std::cout << "total: " << total << "\n";
    return 0;
}
```

```text
3 over 100
total: 1055
```

- `[limit]` captures `limit` **by value**: the lambda gets its own copy, made when the lambda is created.
- `[&total]` captures `total` **by reference**: the lambda changes the real variable.

| Capture | Meaning |
|---|---|
| `[]` | nothing |
| `[x]` | copy of `x` |
| `[&x]` | reference to `x` |
| `[=]` | copies of everything used in the body |
| `[&]` | references to everything used in the body |
| `[=, &x]` | copies by default, but `x` by reference |
| `[this]` | the current object (inside class member functions) |

Listing captures explicitly (`[limit, &total]`) documents exactly what the lambda depends on. `[&]` is convenient for short lambdas used immediately.

### By value versus by reference

The difference matters when the variable changes after the lambda is created:

```cpp
#include <iostream>

int main() {
    int rate = 10;
    auto by_value = [rate](int x) { return x * rate; };
    auto by_ref = [&rate](int x) { return x * rate; };
    rate = 20;
    std::cout << by_value(2) << " " << by_ref(2) << "\n";
    return 0;
}
```

```text
20 40
```

The by-value lambda kept the old rate (10); the by-reference one sees the new rate (20).

**Danger:** a lambda that captures by reference must not be used after the captured variables are destroyed, for example if it is returned from the function that owns them. Capture by value when the lambda may outlive the current scope.

### mutable

Variables captured by value are read-only inside the lambda unless you add `mutable`. This lets a lambda keep its own changing state:

```cpp
#include <iostream>

int main() {
    auto next_id = [counter = 100]() mutable { return ++counter; };
    std::cout << next_id() << " " << next_id() << " " << next_id() << "\n";
    return 0;
}
```

```text
101 102 103
```

`[counter = 100]` is an **init capture**: it creates a new variable inside the lambda.

## Storing lambdas: auto and std::function

Each lambda has its own unique, unnamed type, so `auto` is the usual way to store one. When you need a variable or parameter that can hold **different** callables of the same shape, use `std::function` from `<functional>`:

```cpp
#include <functional>
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, std::function<double(double, double)>> ops = {
        {"+", [](double a, double b) { return a + b; }},
        {"-", [](double a, double b) { return a - b; }},
        {"*", [](double a, double b) { return a * b; }},
        {"/", [](double a, double b) { return b != 0 ? a / b : 0.0; }},
    };
    for (const auto& [symbol, op] : ops) {
        std::cout << "8 " << symbol << " 2 = " << op(8, 2) << "\n";
    }
    return 0;
}
```

```text
8 * 2 = 16
8 + 2 = 10
8 - 2 = 6
8 / 2 = 4
```

`std::function<double(double, double)>` means "anything callable that takes two doubles and returns a double". A map from symbols to operations makes a tiny calculator without a long `if` chain. (Maps have their own page.)

## Functions that take functions

Your own functions can accept lambdas too, which makes them flexible:

```cpp
#include <functional>
#include <iostream>
#include <vector>

std::vector<int> filter(const std::vector<int>& values, const std::function<bool(int)>& keep) {
    std::vector<int> result;
    for (int v : values) {
        if (keep(v)) result.push_back(v);
    }
    return result;
}

int main() {
    std::vector<int> numbers = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    for (int v : filter(numbers, [](int x) { return x % 2 == 0; })) std::cout << v << " ";
    std::cout << "\n";
    int threshold = 7;
    for (int v : filter(numbers, [threshold](int x) { return x >= threshold; })) std::cout << v << " ";
    std::cout << "\n";
    return 0;
}
```

```text
2 4 6 8 10 
7 8 9 10 
```

The same `filter` keeps even numbers or large numbers depending on the lambda passed in. (A template parameter instead of `std::function` avoids a small overhead; the templates page shows how.)

## Common mistakes

- **Forgetting to capture** a variable used in the body (a compile error that names the variable).
- **Capturing by reference** and using the lambda after the variable is gone.
- **Expecting `[=]` to see later changes**: it captured copies.
- **A comparator that returns true for equal elements** (`<=` instead of `<`).
- **Giant lambdas**: if it grows beyond a few lines, make it a named function.

## Summary

- A lambda `[captures](params) { body }` is an unnamed function object, usually stored with `auto`.
- Lambdas tell algorithms such as `sort`, `count_if`, `find_if` and `for_each` what to do.
- Captures choose outside variables: `[x]` copies, `[&x]` references, `[=]` and `[&]` capture everything used.
- `mutable` allows changing captured copies; init captures create new variables.
- `std::function<R(Args...)>` stores any callable with a given signature.
