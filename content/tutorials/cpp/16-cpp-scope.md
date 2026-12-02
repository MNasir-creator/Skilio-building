---
title: Scope and lifetime of variables
summary: Where variables can be used (block, function, global and namespace scope), how long they live, shadowing, static local variables and why globals should be rare.
chapter: Control flow
minutes: 9
quiz:
  - q: "Where can a variable declared inside a loop body be used?"
    kind: single
    options: ["Anywhere in the program", "Only inside that loop body", "Anywhere in the function"]
    correct: [1]
    explain: "A variable's scope is the block { } in which it is declared."
  - q: "What is shadowing?"
    kind: single
    options: ["Copying a variable", "An inner variable with the same name hiding an outer one", "Deleting a variable"]
    correct: [1]
    explain: "The inner name hides the outer one inside its block, which easily causes bugs."
  - q: "What is special about a static local variable?"
    kind: single
    options: ["It cannot change", "It keeps its value between calls of the function", "It is visible everywhere"]
    correct: [1]
    explain: "It is created once and lives until the program ends."
  - q: "Why should global variables be rare?"
    kind: single
    options: ["They are slow", "Any part of the program can change them, making bugs hard to track down", "They are not allowed"]
    correct: [1]
    explain: "Prefer passing values to functions; global constants are fine."
---
Every variable has a **scope**: the part of the program where its name can be used. It also has a **lifetime**: the period during which it exists in memory. In C++, both are usually decided by **blocks**, the regions between `{` and `}`. Understanding scope explains many compile errors ("was not declared in this scope"), helps you avoid subtle bugs, and is the foundation for how C++ manages resources automatically.

## Block scope

A variable declared inside a block exists from its declaration to the closing brace of that block:

```cpp
#include <iostream>

int main() {
    int total = 0;
    for (int i = 1; i <= 3; i++) {
        int square = i * i;
        total += square;
    }
    // i and square no longer exist here
    std::cout << "total: " << total << "\n";
    {
        int temporary = 42;
        std::cout << "inside a bare block: " << temporary << "\n";
    }
    return 0;
}
```

```text
total: 14
inside a bare block: 42
```

- `total` lives in `main`'s block, so it is visible everywhere in `main` after its declaration.
- `i` belongs to the `for` loop, and `square` to the loop body: each repetition gets a fresh `square`.
- A bare `{ }` block creates a new scope too, which is occasionally useful for keeping temporary variables short-lived.

Using a variable outside its scope is a compile error:

```cpp-error
#include <iostream>

int main() {
    for (int i = 0; i < 3; i++) {
        int doubled = i * 2;
    }
    std::cout << doubled << "\n";  // error: 'doubled' was not declared in this scope
    return 0;
}
```

If you need a value after a loop, declare the variable **before** the loop.

## Declare variables close to where they are used

Older C code declared every variable at the top of a function. In C++ it is better to declare each variable as late as possible, in the smallest scope that works:

- the reader sees the variable's type and starting value right where it is used;
- the variable cannot be misused elsewhere;
- it can usually be initialised with a meaningful value instead of a placeholder.

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores = {72, 85, 90, 64};
    int sum = 0;
    for (int s : scores) {
        sum += s;
    }
    const double average = static_cast<double>(sum) / scores.size();
    std::cout << "average: " << average << "\n";
    return 0;
}
```

```text
average: 77.75
```

`average` is declared only once its value is known, so it can be `const`.

## Function scope

Each function has its own variables. Two functions can use the same names without any conflict, because each name lives only inside its function:

```cpp
#include <iostream>

int square(int x) {
    int result = x * x;
    return result;
}

int cube(int x) {
    int result = x * x * x;
    return result;
}

int main() {
    int result = square(3) + cube(2);
    std::cout << result << "\n";
    return 0;
}
```

```text
17
```

The three variables called `result` are completely separate. Parameters such as `x` are local to their function as well.

## Lifetime: automatic variables

Local variables have **automatic** lifetime: they are created when execution reaches their declaration and destroyed when it leaves the block. For simple types that just frees memory; for objects such as strings and vectors, the destructor runs and releases the memory they used. This automatic clean-up at the end of a scope is a cornerstone of C++ (called **RAII**, covered with classes).

```cpp
#include <iostream>
#include <string>

int main() {
    for (int round = 1; round <= 2; round++) {
        std::string message = "round " + std::to_string(round);
        std::cout << message << " created\n";
    }   // message destroyed here, each time
    std::cout << "loop finished\n";
    return 0;
}
```

```text
round 1 created
round 2 created
loop finished
```

## Shadowing

If an inner block declares a variable with the **same name** as an outer one, the inner one **shadows** (hides) the outer one inside that block:

```cpp
#include <iostream>

int main() {
    int count = 10;
    {
        int count = 99;  // a different variable
        std::cout << "inner count: " << count << "\n";
    }
    std::cout << "outer count: " << count << "\n";
    return 0;
}
```

```text
inner count: 99
outer count: 10
```

This is legal but confusing, and a frequent source of bugs: you think you are updating the outer variable, but you change a temporary inner one. The `-Wshadow` compiler flag warns about it. Simply avoid reusing names in nested scopes.

## Global variables

A variable declared outside every function is **global**: visible in the whole file (and potentially the whole program) and alive for the entire run:

```cpp
#include <iostream>

const double VAT_RATE = 0.2;   // a global constant: fine
int calls = 0;                 // a global variable: use sparingly

double with_vat(double price) {
    calls++;
    return price * (1 + VAT_RATE);
}

int main() {
    std::cout << with_vat(10.0) << " " << with_vat(25.0) << "\n";
    std::cout << "with_vat was called " << calls << " times\n";
    return 0;
}
```

```text
12 30
with_vat was called 2 times
```

Global **constants** are perfectly fine. Global **variables** that anything can change make programs hard to understand and test, because any function might have changed them. Prefer passing values as parameters and returning results. Global variables, unlike locals, are automatically initialised to zero.

## static local variables

A `static` local variable is created **once**, the first time execution reaches it, and keeps its value between function calls, while still being visible only inside the function:

```cpp
#include <iostream>

int next_ticket() {
    static int counter = 0;
    counter++;
    return counter;
}

int main() {
    std::cout << next_ticket() << " " << next_ticket() << " " << next_ticket() << "\n";
    return 0;
}
```

```text
1 2 3
```

Without `static`, `counter` would be reset to 0 on every call and the function would always return 1. Static locals are handy for counters and for expensive values that should be computed only once.

## Namespaces and the scope operator

Namespaces group names to avoid clashes between libraries. The **scope operator** `::` picks a name from a namespace, and `::name` alone refers to the global one:

```cpp
#include <iostream>

namespace physics {
    const double g = 9.81;
}

namespace game {
    const double g = 20.0;
}

int main() {
    std::cout << physics::g << " vs " << game::g << "\n";
    return 0;
}
```

```text
9.81 vs 20
```

The organising code page shows how namespaces help structure larger programs.

## Common mistakes

- **Using a variable after its block has ended.**
- **Declaring a variable inside a loop** when its value is needed afterwards.
- **Shadowing** an outer variable by accident; compile with `-Wshadow`.
- **Relying on global variables** for communication between functions.
- **Returning a reference or pointer to a local variable**, which no longer exists after the function returns (pointers chapter).

## Summary

- A variable's scope is the block `{ }` it is declared in; it cannot be used outside.
- Declare variables as late as possible, in the smallest scope, ideally initialised and `const`.
- Local variables are destroyed at the end of their block; objects clean up automatically.
- Inner variables with the same name shadow outer ones: avoid it.
- Global constants are fine, global variables should be rare; `static` locals keep their value between calls; namespaces separate names.
