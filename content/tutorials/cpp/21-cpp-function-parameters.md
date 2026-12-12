---
title: Function parameters - value, reference and const
summary: Pass arguments by value, by reference and by const reference, return several results, use default arguments, and choose the right parameter style for each situation.
chapter: Functions
minutes: 11
quiz:
  - q: "What does `void add_one(int& x)` allow?"
    kind: single
    options: ["Nothing different from int x", "The function changes the caller's variable", "x cannot be changed"]
    correct: [1]
    explain: "& makes x a reference to the caller's variable."
  - q: "Which parameter style is best for a large string the function only reads?"
    kind: single
    options: ["std::string s", "const std::string& s", "std::string& s"]
    correct: [1]
    explain: "const reference: no copy, and no accidental changes."
  - q: "Which of these calls is invalid for `void f(int& x)`?"
    kind: single
    options: ["int n = 1; f(n);", "f(5);"]
    correct: [1]
    explain: "A non-const reference needs a real variable, not a temporary value like 5."
  - q: "Where must default arguments go?"
    kind: single
    options: ["Anywhere", "At the end of the parameter list", "At the start"]
    correct: [1]
    explain: "Once a parameter has a default, all parameters after it need one too."
  - q: "What is a clean way to return two values?"
    kind: single
    options: ["Return a struct or std::pair", "Use two return statements", "Use global variables"]
    correct: [0]
    explain: "A struct or pair (with structured bindings) returns several values clearly."
---
How a function receives its arguments decides two things: whether it can **change** the caller's variables, and whether the arguments are **copied**. C++ gives you the choice explicitly, which is one of its biggest differences from Python. Choosing well makes programs both correct and fast. This page covers passing by value, by reference and by const reference, default arguments, and returning more than one result.

## Pass by value: a copy

By default, a parameter is a **copy** of the argument. Changes inside the function do not affect the caller:

```cpp
#include <iostream>

void add_bonus(int score) {
    score += 10;
    std::cout << "inside: " << score << "\n";
}

int main() {
    int my_score = 50;
    add_bonus(my_score);
    std::cout << "outside: " << my_score << "\n";
    return 0;
}
```

```text
inside: 60
outside: 50
```

Passing by value is safe and simple, and ideal for small types such as `int`, `double`, `char` and `bool`, which are as cheap to copy as anything else.

## Pass by reference: change the caller's variable

Add `&` after the type to make the parameter a **reference**: another name for the caller's variable. Changes inside the function change the original:

```cpp
#include <iostream>

void add_bonus(int& score) {
    score += 10;
}

void swap_values(int& a, int& b) {
    int temp = a;
    a = b;
    b = temp;
}

int main() {
    int my_score = 50;
    add_bonus(my_score);
    std::cout << my_score << "\n";
    int x = 1, y = 2;
    swap_values(x, y);
    std::cout << x << " " << y << "\n";
    return 0;
}
```

```text
60
2 1
```

A non-const reference must be given a real variable. Calling `add_bonus(50)` does not compile, because there is no variable for the function to change:

```cpp-error
void add_bonus(int& score) { score += 10; }

int main() {
    add_bonus(50);  // error: cannot bind a non-const reference to a temporary
    return 0;
}
```

Use reference parameters when changing the argument is the **purpose** of the function. Make that obvious from the function's name, because the call `add_bonus(my_score)` looks identical either way.

## Pass by const reference: read without copying

Copying a large object, such as a long string or a vector with a million elements, takes time and memory. A **const reference** avoids the copy and also promises not to change the argument:

```cpp
#include <iostream>
#include <string>
#include <vector>

int count_long_words(const std::vector<std::string>& words, std::size_t min_length) {
    int count = 0;
    for (const std::string& w : words) {
        if (w.size() >= min_length) count++;
    }
    return count;
}

int main() {
    std::vector<std::string> words = {"cat", "elephant", "giraffe", "ox", "hippopotamus"};
    std::cout << count_long_words(words, 7) << "\n";
    return 0;
}
```

```text
3
```

If the function tried to change `words`, the compiler would refuse. Const references also accept temporaries, so `count_long_words({"a", "bbbbbbb"}, 7)` works.

## Choosing a parameter style

| You want to | Parameter |
|---|---|
| Read a small value (`int`, `double`, `char`, `bool`) | by value: `int x` |
| Read a larger object (string, vector, struct) | const reference: `const std::string& s` |
| Change the caller's variable | reference: `int& x` |
| Take a copy you will modify or keep anyway | by value: `std::string s` |
| Read text from strings or literals | `std::string_view s` |

The last row of "by value" matters: if a function needs its own copy anyway (to change it locally and return it), taking the parameter by value is simplest:

```cpp
#include <algorithm>
#include <iostream>
#include <string>

std::string reversed(std::string text) {
    std::reverse(text.begin(), text.end());
    return text;
}

int main() {
    std::string word = "stressed";
    std::cout << reversed(word) << " (original: " << word << ")\n";
    return 0;
}
```

```text
desserts (original: stressed)
```

## Default arguments

Parameters can have **default values**, used when the caller leaves them out. Defaults must come at the **end** of the parameter list:

```cpp
#include <iostream>
#include <string>

std::string greet(const std::string& name, const std::string& greeting = "Hello", char end = '!') {
    return greeting + ", " + name + end;
}

int main() {
    std::cout << greet("Amina") << "\n";
    std::cout << greet("Bilal", "Welcome back") << "\n";
    std::cout << greet("Chen", "Good morning", '.') << "\n";
    return 0;
}
```

```text
Hello, Amina!
Welcome back, Bilal!
Good morning, Chen.
```

You cannot skip a middle argument: to change `end`, you must also give `greeting`. If a function has a separate declaration, put the defaults in the **declaration** only.

## Returning several values

A function has one return value, but that value can hold several things.

### A struct

The clearest option is a small struct with named fields:

```cpp
#include <iostream>
#include <vector>

struct Stats {
    int min;
    int max;
    double average;
};

Stats summarise(const std::vector<int>& values) {
    Stats s{values[0], values[0], 0.0};
    int sum = 0;
    for (int v : values) {
        if (v < s.min) s.min = v;
        if (v > s.max) s.max = v;
        sum += v;
    }
    s.average = static_cast<double>(sum) / values.size();
    return s;
}

int main() {
    Stats st = summarise({72, 95, 58, 81});
    std::cout << st.min << " " << st.max << " " << st.average << "\n";
    auto [low, high, avg] = summarise({3, 9, 6});
    std::cout << low << " " << high << " " << avg << "\n";
    return 0;
}
```

```text
58 95 76.5
3 9 6
```

`auto [low, high, avg] = ...` is a **structured binding** (C++17): it unpacks the struct's fields into separate variables.

### std::pair and std::tuple

For quick two-part results, `std::pair` (or `std::tuple` for more) saves defining a struct:

```cpp
#include <iostream>
#include <utility>

std::pair<int, int> divide(int total, int per_box) {
    return {total / per_box, total % per_box};
}

int main() {
    auto [boxes, left_over] = divide(23, 6);
    std::cout << boxes << " full boxes, " << left_over << " left over\n";
    return 0;
}
```

```text
3 full boxes, 5 left over
```

### Output parameters

Older code returns extra results through reference parameters, as in `bool parse(const std::string& text, int& out)`. It is still common for "did it work?" functions, but returning a struct, a pair or a `std::optional` (modern C++ page) is usually clearer.

## A note on performance

Returning large objects such as vectors or strings **by value** is efficient in modern C++. The compiler either builds the result directly in the caller's variable or **moves** it (transferring ownership of the memory instead of copying the elements). So write `std::vector<int> make_list()` rather than filling an output parameter.

## Common mistakes

- **Forgetting `&`** when the function is meant to change the argument.
- **Passing big objects by value** when a `const&` would avoid a copy.
- **Using a non-const `&` for read-only parameters**, which then refuses temporaries and invites accidental changes.
- **Defaults in the middle** of the parameter list.
- **Returning a reference to a local variable**, which no longer exists after the function returns.

## Summary

- By value copies the argument; changes stay inside the function. Ideal for small types.
- By reference (`T&`) lets the function change the caller's variable.
- By const reference (`const T&`) reads large objects without copying.
- Default arguments go at the end of the parameter list.
- Return several values with a struct, `std::pair` or `std::tuple`, unpacked with structured bindings.
