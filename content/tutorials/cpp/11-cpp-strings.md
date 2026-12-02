---
title: C++ strings
summary: Create and join std::string values, get their length, read and change characters, compare strings, loop over characters, and format text with std::format.
chapter: Basics
minutes: 10
quiz:
  - q: "How do you get the number of characters in a std::string s?"
    kind: single
    options: ["len(s)", "s.length() or s.size()", "s.count()"]
    correct: [1]
    explain: "length() and size() are the same."
  - q: "What does `s[0]` give for s = \"Hello\"?"
    kind: single
    options: ["\"H\"", "'H' (a char)", "Hello"]
    correct: [1]
    explain: "Indexing gives a single char; indexes start at 0."
  - q: "Can you join two string literals with + like \"a\" + \"b\"?"
    kind: single
    options: ["Yes", "No, at least one side must be a std::string"]
    correct: [1]
    explain: "Literals are C-style character arrays; std::string(\"a\") + \"b\" works."
  - q: "What is the difference between s[i] and s.at(i)?"
    kind: single
    options: ["None", "at() checks the index and throws an exception if it is out of range", "at() is faster"]
    correct: [1]
    explain: "[] does no check; reading past the end is undefined behaviour."
  - q: "Which header provides std::format?"
    kind: single
    options: ["<format>", "<string>", "<iomanip>"]
    correct: [0]
    explain: "C++20 adds std::format in <format>."
---
Text is everywhere in programs: names, messages, file contents, commands. C++ represents text with **`std::string`** from the `<string>` header: a sequence of characters that grows and shrinks as needed and manages its own memory. Strings in C++ are **mutable** (you can change characters in place), unlike Python. This page covers creating, joining, measuring, indexing and comparing strings, plus modern formatting with `std::format`. The next page covers searching and changing text.

## Creating strings

```cpp
#include <iostream>
#include <string>

int main() {
    std::string greeting = "Hello";
    std::string empty;
    std::string stars(5, '*');
    std::string copy = greeting;
    std::cout << greeting << " [" << empty << "] " << stars << " " << copy << "\n";
    return 0;
}
```

```text
Hello [] ***** Hello
```

- A string can be created from a literal, left empty, or filled with a repeated character: `std::string(5, '*')`.
- Assignment **copies** the text: changing `copy` later does not affect `greeting`.

## Joining strings

`+` joins (concatenates) strings, and `+=` appends to an existing one:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string first = "Amina";
    std::string last = "Khan";
    std::string full = first + " " + last;
    std::cout << full << "\n";

    std::string log = "start";
    log += ", step 1";
    log += ", step 2";
    log += '!';
    std::cout << log << "\n";

    int age = 30;
    std::string message = full + " is " + std::to_string(age);
    std::cout << message << "\n";
    return 0;
}
```

```text
Amina Khan
start, step 1, step 2!
Amina Khan is 30
```

Numbers are not joined automatically; convert them with `std::to_string` first. And two string **literals** cannot be added directly, because literals are old C-style character arrays rather than `std::string` objects:

```cpp-error
#include <string>

int main() {
    std::string bad = "Hello, " + "world";  // error: cannot add two pointers
    return 0;
}
```

At least one side must be a `std::string`: `std::string("Hello, ") + "world"` works. In C++14 and later you can also write `"Hello, "s + "world"` after `using namespace std::string_literals;`.

## Length and emptiness

```cpp
#include <iostream>
#include <string>

int main() {
    std::string word = "programming";
    std::cout << word.length() << " " << word.size() << "\n";
    std::string nothing;
    std::cout << std::boolalpha << nothing.empty() << " " << word.empty() << "\n";
    return 0;
}
```

```text
11 11
true false
```

`length()` and `size()` are identical. `empty()` is the clearest way to test for an empty string.

## Characters and indexes

Each character has an **index**, starting at 0. `s[i]` reads or changes a single `char`:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string word = "Hello";
    std::cout << word[0] << " " << word[4] << "\n";
    std::cout << word.front() << " " << word.back() << "\n";
    word[0] = 'J';
    std::cout << word << "\n";
    return 0;
}
```

```text
H o
H o
Jello
```

The last valid index is `size() - 1`. Reading `word[10]` on a 5-character string is **undefined behaviour**: no error message, just garbage or a crash. `at()` checks the index and throws an exception instead:

```cpp
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    std::string word = "Hello";
    try {
        std::cout << word.at(1) << "\n";
        std::cout << word.at(10) << "\n";
    } catch (const std::out_of_range&) {
        std::cout << "index 10 is out of range\n";
    }
    return 0;
}
```

```text
e
index 10 is out of range
```

Use `at()` when an index might be wrong, for example when it comes from user input.

## Looping over characters

A **range-based for loop** visits every character in order. Use a reference (`char&`) to change them:

```cpp
#include <cctype>
#include <iostream>
#include <string>

int main() {
    std::string text = "Hello World 2026";
    int letters = 0, digits = 0, spaces = 0;
    for (char c : text) {
        if (std::isalpha(static_cast<unsigned char>(c))) letters++;
        else if (std::isdigit(static_cast<unsigned char>(c))) digits++;
        else if (c == ' ') spaces++;
    }
    std::cout << letters << " letters, " << digits << " digits, " << spaces << " spaces\n";

    for (char& c : text) {
        c = static_cast<char>(std::toupper(static_cast<unsigned char>(c)));
    }
    std::cout << text << "\n";
    return 0;
}
```

```text
10 letters, 4 digits, 2 spaces
HELLO WORLD 2026
```

The character tests and conversions (`isalpha`, `isdigit`, `isspace`, `toupper`, `tolower`) come from `<cctype>`. The `unsigned char` cast is the safe way to call them, because passing a negative `char` value is undefined behaviour.

A classic loop with an index works too, when you need the position:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string word = "level";
    bool palindrome = true;
    for (std::size_t i = 0; i < word.size() / 2; i++) {
        if (word[i] != word[word.size() - 1 - i]) {
            palindrome = false;
        }
    }
    std::cout << word << (palindrome ? " is" : " is not") << " a palindrome\n";
    return 0;
}
```

```text
level is a palindrome
```

`std::size_t` is the unsigned type the library uses for sizes and indexes.

## Comparing strings

`==`, `!=`, `<`, `>` and friends compare strings character by character (alphabetical order by character code):

```cpp
#include <iostream>
#include <string>

int main() {
    std::string a = "apple", b = "banana", c = "Apple";
    std::cout << std::boolalpha;
    std::cout << (a == "apple") << " " << (a < b) << "\n";
    std::cout << (a == c) << " " << (c < a) << "\n";
    return 0;
}
```

```text
true true
false true
```

Comparison is **case-sensitive**, and capital letters come before lowercase ones (`'A'` is 65, `'a'` is 97). For case-insensitive comparison, convert both strings to lowercase first.

## Formatting with std::format

C++20's `std::format` (in `<format>`) builds strings with `{}` placeholders, much like Python's f-strings and `str.format`:

```cpp
#include <format>
#include <iostream>
#include <string>

int main() {
    std::string name = "Bilal";
    int score = 87;
    double ratio = 0.8734;
    std::cout << std::format("{} scored {} points ({:.1f}%)\n", name, score, ratio * 100);
    std::cout << std::format("|{:<10}|{:>6}|{:^7}|\n", "left", 42, "mid");
    std::cout << std::format("{:08.3f} {:x} {:b}\n", 3.14159, 255, 5);
    return 0;
}
```

```text
Bilal scored 87 points (87.3%)
|left      |    42|  mid  |
0003.142 ff 101
```

| Spec | Meaning |
|---|---|
| `{}` | the next value, default format |
| `{:.2f}` | two decimals |
| `{:<10}` `{:>10}` `{:^10}` | left, right or centre in 10 characters |
| `{:08.3f}` | width 8, padded with zeros, 3 decimals |
| `{:x}` `{:b}` | hexadecimal, binary |

`std::format` needs GCC 13+, clang 17+ or Visual Studio 2019 16.10+. With older compilers, use `<iomanip>` (output page) or the `{fmt}` library, on which `std::format` is based.

## Strings and input

Remember from the input page: `std::cin >> word` reads one word, `std::getline(std::cin, line)` reads a whole line.

## Common mistakes

- **Adding two literals** (`"a" + "b"`): make one a `std::string`.
- **Adding a number to a string** without `std::to_string`: `"Age: " + 30` compiles but does pointer arithmetic, not joining.
- **Indexing past the end** with `[]`: use `at()` when unsure.
- **Forgetting that comparisons are case-sensitive.**
- **Single quotes for strings**: `'hello'` is not a string; use double quotes.

## Summary

- `std::string` holds text; join with `+` and `+=`, convert numbers with `std::to_string`.
- `size()` / `length()` give the length; `empty()` tests for no characters.
- `s[i]` reads or changes a character (no checks); `s.at(i)` checks the index.
- Loop over characters with `for (char c : s)`; use `char&` to modify; `<cctype>` tests and converts characters.
- Comparisons are case-sensitive; `std::format` builds formatted text with `{}` placeholders.
