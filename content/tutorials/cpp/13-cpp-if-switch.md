---
title: C++ if, else and switch
summary: Make decisions with if, else if and else, combine and nest conditions, use switch for many fixed cases, avoid fall-through bugs and write clear guard clauses.
chapter: Control flow
minutes: 11
quiz:
  - q: "Which keyword checks another condition when the first if was false?"
    kind: single
    options: ["elif", "else if", "otherwise"]
    correct: [1]
    explain: "C++ uses two words: else if."
  - q: "What happens if you forget break in a switch case?"
    kind: single
    options: ["A compile error", "Execution falls through into the next case", "The switch stops"]
    correct: [1]
    explain: "Without break, the following cases run too."
  - q: "Can a switch test a std::string?"
    kind: single
    options: ["Yes", "No, only integers, characters and enums"]
    correct: [1]
    explain: "Use if / else if chains for strings."
  - q: "What is printed? `int x = 0; if (x) std::cout << \"yes\"; else std::cout << \"no\";`"
    kind: single
    options: ["yes", "no", "Nothing"]
    correct: [1]
    explain: "0 counts as false; any other number counts as true."
---
Programs need to make **decisions**: give a discount if the order is large, show an error if the password is wrong, choose a different action for each menu option. C++ has two main tools: the `if` statement, which handles any condition, and the `switch` statement, which chooses between many fixed values. This page covers both, plus the habits that keep decision code readable and correct.

## if

The code inside the braces runs only if the condition is true:

```cpp
#include <iostream>

int main() {
    int temperature = 31;
    if (temperature > 30) {
        std::cout << "It's hot today.\n";
    }
    std::cout << "Done.\n";
    return 0;
}
```

```text
It's hot today.
Done.
```

The condition goes in **parentheses** and the body in **braces**. If the body is a single statement, the braces are optional, but always using them prevents a classic bug: adding a second line later that looks like part of the `if` but is not.

## if and else

`else` gives an alternative when the condition is false:

```cpp
#include <iostream>

int main() {
    int age = 16;
    if (age >= 18) {
        std::cout << "You can vote.\n";
    } else {
        std::cout << "You can vote in " << 18 - age << " years.\n";
    }
    return 0;
}
```

```text
You can vote in 2 years.
```

## else if: several possibilities

Chain conditions with `else if`. C++ checks them **from top to bottom** and runs only the first one that is true:

```cpp
#include <iostream>

int main() {
    int scores[] = {95, 82, 67, 45};
    for (int score : scores) {
        char grade;
        if (score >= 90) {
            grade = 'A';
        } else if (score >= 80) {
            grade = 'B';
        } else if (score >= 65) {
            grade = 'C';
        } else {
            grade = 'F';
        }
        std::cout << score << " -> " << grade << "\n";
    }
    return 0;
}
```

```text
95 -> A
82 -> B
67 -> C
45 -> F
```

Because the checks run in order, the second condition does not need `score < 90`: any score that reaches it is already below 90. Put the most specific conditions first.

## Combining conditions

Use `&&` (and), `||` (or) and `!` (not) to build compound conditions:

```cpp
#include <iostream>

int main() {
    int age = 70;
    bool is_student = false;
    double price = 12.0;
    if (age < 12 || age >= 65) {
        price *= 0.5;
    } else if (is_student && age < 26) {
        price *= 0.8;
    }
    std::cout << "Ticket: " << price << "\n";
    return 0;
}
```

```text
Ticket: 6
```

## Truthiness

Conditions are converted to `bool`. Numbers count as **false if zero** and true otherwise; this is common in older code and when checking counts:

```cpp
#include <iostream>
#include <string>

int main() {
    int unread = 3;
    std::string name;
    if (unread) {
        std::cout << "You have " << unread << " unread messages\n";
    }
    if (name.empty()) {
        std::cout << "No name entered\n";
    }
    return 0;
}
```

```text
You have 3 unread messages
No name entered
```

Writing `if (unread > 0)` is often clearer than relying on truthiness.

## Nested ifs and guard clauses

An `if` can contain another `if`, but deep nesting quickly becomes hard to read:

```cpp
#include <iostream>

int main() {
    bool logged_in = true;
    bool has_permission = true;
    int file_size_mb = 120;

    if (logged_in) {
        if (has_permission) {
            if (file_size_mb <= 100) {
                std::cout << "Uploading...\n";
            } else {
                std::cout << "File too large\n";
            }
        } else {
            std::cout << "No permission\n";
        }
    } else {
        std::cout << "Please log in\n";
    }
    return 0;
}
```

```text
File too large
```

**Guard clauses** handle the problem cases first and leave early, keeping the main path flat and readable. Inside a function, `return` leaves immediately:

```cpp
#include <iostream>
#include <string>

std::string try_upload(bool logged_in, bool has_permission, int file_size_mb) {
    if (!logged_in) {
        return "Please log in";
    }
    if (!has_permission) {
        return "No permission";
    }
    if (file_size_mb > 100) {
        return "File too large";
    }
    return "Uploading...";
}

int main() {
    std::cout << try_upload(true, true, 120) << "\n";
    std::cout << try_upload(true, true, 20) << "\n";
    std::cout << try_upload(false, true, 20) << "\n";
    return 0;
}
```

```text
File too large
Uploading...
Please log in
```

Same logic, no nesting. Functions are covered in detail in their own chapter.

## if with an initialiser (C++17)

You can declare a variable that exists only for the `if` and its `else`:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string email = "amina@example.com";
    if (std::size_t at = email.find('@'); at != std::string::npos) {
        std::cout << "domain: " << email.substr(at + 1) << "\n";
    } else {
        std::cout << "not an email\n";
    }
    return 0;
}
```

```text
domain: example.com
```

This keeps helper variables close to where they are used and out of the rest of the code.

## switch

When one value is compared with many **fixed** options, `switch` is cleaner than a long `else if` chain:

```cpp
#include <iostream>

int main() {
    int choices[] = {1, 3, 7};
    for (int choice : choices) {
        switch (choice) {
            case 1:
                std::cout << "New game\n";
                break;
            case 2:
                std::cout << "Load game\n";
                break;
            case 3:
                std::cout << "Settings\n";
                break;
            default:
                std::cout << "Unknown option " << choice << "\n";
                break;
        }
    }
    return 0;
}
```

```text
New game
Settings
Unknown option 7
```

- `switch` works with integers, characters and enumerations, but **not** strings or doubles.
- Each `case` label must be a constant.
- `break` ends the switch; `default` runs when no case matches.

### Fall-through

Without `break`, execution **falls through** into the next case. That is usually a bug, but it is also how several values share one action:

```cpp
#include <iostream>

int main() {
    char letters[] = {'a', 'x', 'E'};
    for (char c : letters) {
        switch (c) {
            case 'a': case 'e': case 'i': case 'o': case 'u':
            case 'A': case 'E': case 'I': case 'O': case 'U':
                std::cout << c << " is a vowel\n";
                break;
            default:
                std::cout << c << " is not a vowel\n";
        }
    }
    return 0;
}
```

```text
a is a vowel
x is not a vowel
E is a vowel
```

When you deliberately let one case's code continue into the next, mark it with `[[fallthrough]];` so readers (and the compiler's warnings) know it is intentional.

### switch with enumerations

`switch` pairs naturally with `enum class`. With warnings on, the compiler even tells you if you forget to handle one of the values:

```cpp
#include <iostream>

enum class Light { Red, Yellow, Green };

int main() {
    Light now = Light::Yellow;
    switch (now) {
        case Light::Red:
            std::cout << "Stop\n";
            break;
        case Light::Yellow:
            std::cout << "Get ready\n";
            break;
        case Light::Green:
            std::cout << "Go\n";
            break;
    }
    return 0;
}
```

```text
Get ready
```

## if or switch?

| Situation | Use |
|---|---|
| Ranges or complex conditions (`score >= 90`) | `if / else if` |
| Strings or doubles | `if / else if` |
| One integer, character or enum against fixed values | `switch` |
| Two outcomes in an expression | `? :` |

## Common mistakes

- **`=` instead of `==`** in a condition.
- **A semicolon after the condition**: `if (x > 5);` ends the `if` immediately, and the block below always runs.
- **Missing braces** when adding a second line to a one-line `if`.
- **Forgetting `break`** in a switch.
- **Ordering `else if` checks badly**, so a broad condition hides more specific ones.

## Summary

- `if`, `else if` and `else` run the first block whose condition is true.
- Combine conditions with `&&`, `||` and `!`; zero counts as false.
- Prefer guard clauses to deep nesting; C++17 allows an initialiser inside `if`.
- `switch` chooses between fixed integer, character or enum values; `break` ends each case, `default` catches the rest.
- Fall-through runs the next case; use it deliberately and mark it with `[[fallthrough]]`.
