---
title: C++ comments and variables
summary: Write comments, declare and initialise variables, choose good names, use brace initialisation, change values and swap them, and understand why uninitialised variables are dangerous.
chapter: Basics
minutes: 9
quiz:
  - q: "Which line declares an integer variable called age with the value 30?"
    kind: single
    options: ["age = 30;", "int age = 30;", "integer age(30)"]
    correct: [1]
    explain: "A declaration gives the type, then the name, then the starting value."
  - q: "Which of these is a valid variable name?"
    kind: single
    options: ["2nd_place", "total_score", "my-score", "int"]
    correct: [1]
    explain: "Names cannot start with a digit, contain hyphens or be keywords."
  - q: "What is risky about `int count;` with no value?"
    kind: single
    options: ["Nothing, it is 0", "Its value is undefined garbage until you assign one", "It does not compile"]
    correct: [1]
    explain: "Local variables are not set to 0 automatically. Always initialise them."
  - q: "What does `int x{3.7};` do?"
    kind: single
    options: ["Stores 3", "Stores 4", "Fails to compile because braces forbid narrowing"]
    correct: [2]
    explain: "Brace initialisation refuses conversions that lose information."
  - q: "How do you write a comment that spans several lines?"
    kind: single
    options: ["# ... #", "/* ... */", "<!-- ... -->"]
    correct: [1]
    explain: "// comments one line; /* */ can span lines."
---
A **variable** is a named box in memory that holds a value: a score, a price, a name. Unlike Python, C++ needs to know the **type** of every variable when you create it, so the compiler can reserve the right amount of memory and check that you use the value correctly. This page shows how to declare and initialise variables, the rules and conventions for naming them, and how to write comments that explain your code.

## Comments

Comments are notes for humans; the compiler ignores them.

```cpp
#include <iostream>

int main() {
    // A single-line comment runs to the end of the line.
    int lives = 3;  // comments can follow code

    /* A block comment can
       span several lines. */
    std::cout << "Lives: " << lives << "\n";
    return 0;
}
```

```text
Lives: 3
```

Good comments explain **why** something is done, not what the code obviously does. `lives = 3; // start with 3 lives` adds nothing; `// three lives, as in the original level design` explains a decision. Clear names usually make "what" comments unnecessary.

You can also "comment out" a line temporarily to stop it from running while testing.

## Declaring variables

A declaration states the **type**, then the **name**, and usually a starting value:

```cpp
#include <iostream>
#include <string>

int main() {
    int age = 30;
    double height = 1.72;
    char grade = 'A';
    bool is_member = true;
    std::string name = "Amina";

    std::cout << name << " is " << age << ", " << height << " m tall, grade "
              << grade << ", member: " << is_member << "\n";
    return 0;
}
```

```text
Amina is 30, 1.72 m tall, grade A, member: 1
```

The most common types:

| Type | Holds | Example |
|---|---|---|
| `int` | whole numbers | `42`, `-7` |
| `double` | decimal numbers | `3.14`, `-0.5` |
| `char` | one character | `'A'`, `'?'` |
| `bool` | `true` or `false` | `true` |
| `std::string` | text (needs `#include <string>`) | `"hello"` |

Notice that `true` prints as `1`. The data types page shows how to print `true` instead and covers many more types.

## Initialisation styles

C++ has several ways to give a variable its first value:

```cpp
#include <iostream>

int main() {
    int a = 5;    // copy initialisation
    int b(6);     // direct initialisation
    int c{7};     // brace (uniform) initialisation
    int d{};      // braces with nothing: zero
    std::cout << a << " " << b << " " << c << " " << d << "\n";
    return 0;
}
```

```text
5 6 7 0
```

Brace initialisation has an important advantage: it refuses **narrowing** conversions that would lose information:

```cpp-error
int main() {
    int price{9.99};  // error: narrowing from double to int
    return price;
}
```

With `int price = 9.99;` the compiler would silently drop the `.99` (with only a warning, if warnings are on). With braces, the mistake becomes a compile error. Many style guides recommend braces for this reason; this course uses both `=` (familiar and readable) and braces where they help.

## Always initialise

A local variable declared without a value is **uninitialised**: it holds whatever bits happened to be in that memory, and reading it is **undefined behaviour**, meaning the program may print garbage, crash, or seem to work and then fail later:

```cpp-error
#include <iostream>

int main() {
    int total;              // no value!
    total = total + 10;     // reads garbage
    std::cout << total << "\n";
    return 0;
}
```

With warnings turned on, the compiler flags this. The fix is simple: always give variables a starting value, even if it is `0` or `{}`.

## Changing values

After declaration, assign new values with `=`. The type never changes:

```cpp
#include <iostream>

int main() {
    int score = 10;
    std::cout << "Start: " << score << "\n";
    score = 25;
    std::cout << "After assignment: " << score << "\n";
    score = score + 5;
    std::cout << "After adding 5: " << score << "\n";
    score += 10;
    std::cout << "After += 10: " << score << "\n";
    return 0;
}
```

```text
Start: 10
After assignment: 25
After adding 5: 30
After += 10: 40
```

`score = score + 5` reads the old value, adds 5 and stores the result. `+=` is the shorter form (operators page).

### Several variables at once

You can declare several variables of the same type in one statement, but give each its own value:

```cpp
#include <iostream>

int main() {
    int x = 1, y = 2, z = 3;
    std::cout << x + y + z << "\n";
    return 0;
}
```

```text
6
```

Beware of `int x, y, z = 3;`, which only initialises `z`. One declaration per line is usually clearer.

### Swapping two values

A classic exercise: to swap two variables, you need a temporary third one, or `std::swap`:

```cpp
#include <iostream>
#include <utility>

int main() {
    int left = 4, right = 9;
    int temp = left;
    left = right;
    right = temp;
    std::cout << left << " " << right << "\n";
    std::swap(left, right);
    std::cout << left << " " << right << "\n";
    return 0;
}
```

```text
9 4
4 9
```

## Naming rules

Variable names (identifiers):

- may contain letters, digits and underscores;
- must not start with a digit;
- are **case-sensitive**: `score` and `Score` are different;
- must not be a **keyword** such as `int`, `return`, `class` or `if`.

```cpp
int player_score = 0;   // fine (snake_case)
int playerScore = 0;    // fine (camelCase)
int _hidden = 0;        // legal, but names starting with _ are best avoided
```

Pick one style (`snake_case` or `camelCase`) and use it consistently. Choose **descriptive** names: `seconds_elapsed` beats `s`, and `total_price` beats `tp`. Single letters are fine for short loop counters such as `i`.

## auto: let the compiler choose the type

`auto` declares a variable whose type is taken from its initial value:

```cpp
#include <iostream>
#include <string>

int main() {
    auto count = 10;          // int
    auto ratio = 0.75;        // double
    auto letter = 'q';        // char
    auto name = std::string("Bilal");
    std::cout << count << " " << ratio << " " << letter << " " << name << "\n";
    return 0;
}
```

```text
10 0.75 q Bilal
```

`auto` is useful for long type names (you will see many later), but for simple values, writing the type makes code easier to read. Note that `auto name = "Bilal";` would give a C-style character pointer, not a `std::string`, which is why the example builds a string explicitly.

## Common mistakes

- **Using a variable before declaring it**: the compiler reports "was not declared in this scope".
- **Uninitialised variables**: always give a starting value.
- **Assigning a different type** and losing data, such as storing 9.99 in an `int`. Brace initialisation catches it.
- **Declaring the same name twice** in the same block.
- **Confusing `=` (assignment) with `==` (comparison)**, covered on the operators page.

## Summary

- Comments use `//` for one line and `/* */` for several; explain why, not what.
- Declare variables as `type name = value;`; common types are `int`, `double`, `char`, `bool` and `std::string`.
- Brace initialisation `int x{5};` refuses narrowing conversions; `int x{};` is zero.
- Always initialise variables; reading an uninitialised variable is undefined behaviour.
- Names are case-sensitive, cannot start with a digit or be keywords; `auto` infers the type.
