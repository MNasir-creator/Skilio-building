---
title: C++ syntax and output
summary: cout, new lines and using namespace std.
chapter: Getting started
minutes: 6
quiz:
  - q: "Which two ways start a new line with cout? Choose all that apply."
    kind: multiple
    options: ["\\n", "std::endl", "newline()", "<br>"]
    correct: [0, 1]
    explain: "Write \"\\n\" inside the text or send std::endl."
  - q: "What does `using namespace std;` let you do?"
    kind: single
    options: ["Write cout instead of std::cout", "Run the program faster", "Skip the main() function"]
    correct: [0]
    explain: "It lets you use names from the std namespace without the std:: prefix."
---
## Printing several things

`cout` sends values to the screen with the `<<` operator. You can chain them:

```cpp
#include <iostream>

int main() {
    std::cout << "Total: " << 3 + 4 << "\n";
    return 0;
}
```

```text
Total: 7
```

## New lines

`cout` does not add a new line by itself. Use `"\n"` or `std::endl`:

```cpp
std::cout << "Line one\n";
std::cout << "Line two" << std::endl;
```

## using namespace std

Writing `std::` everywhere gets long. Many tutorials add this line:

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Hello!\n";
    return 0;
}
```

It is fine in small programs. In large projects, keep the `std::` prefix to avoid name clashes.

## Blocks and indentation

Curly braces `{ }` group statements into a block. Indentation is not required by C++, but always indent for readability.
