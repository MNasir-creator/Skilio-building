---
title: C++ user input
summary: Read numbers and words with cin, whole lines with getline, mix the two safely, validate input and recover from bad values, and read from strings with stringstream.
chapter: Basics
minutes: 11
quiz:
  - q: "Why use getline instead of cin >> for a full name?"
    kind: single
    options: ["cin >> stops at the first space", "getline is faster", "cin cannot read text"]
    correct: [0]
    explain: "cin >> reads one word. getline reads the whole line including spaces."
  - q: "What happens when a user types abc into `cin >> age` (age is int)?"
    kind: single
    options: ["age becomes 0 and cin enters a fail state", "The program reads 97", "abc is stored as text"]
    correct: [0]
    explain: "The read fails; you must clear the error and discard the bad input before reading again."
  - q: "After `cin >> age;`, why might the next getline return an empty line?"
    kind: single
    options: ["The newline typed after the number is still waiting in the input", "getline is broken", "age was too large"]
    correct: [0]
    explain: "Skip the leftover newline with std::ws or cin.ignore before getline."
  - q: "Which object reads values from a string instead of the keyboard?"
    kind: single
    options: ["std::istringstream", "std::cout", "std::string_view"]
    correct: [0]
    explain: "A string stream works like cin but reads from text you give it."
---
Programs become interactive when they read input: a user's name, a number of tickets, a menu choice. In C++, **`std::cin`** (character input) reads from the keyboard, using the `>>` operator, the mirror image of `std::cout <<`. Input is where programs meet the unpredictable real world: people type words where you expect numbers, add extra spaces, or press Enter at odd moments. This page covers reading input and, just as importantly, handling bad input gracefully.

The **Example run** boxes on this page show what a session looks like, with the text the user typed included. The programs were compiled and run like every other example, but since nobody types into them during the check, their typed sessions are shown as examples rather than verified output.

## Reading a value with cin

```cpp
#include <iostream>

int main() {
    int age = 0;
    std::cout << "Enter your age: ";
    std::cin >> age;
    std::cout << "Next year you will be " << age + 1 << "\n";
    return 0;
}
```

```console
Enter your age: 20
Next year you will be 21
```

`std::cin >> age` waits for the user to type something and press Enter, converts the text to an `int` and stores it in `age`. The type of the variable decides how the input is read.

## Several values

`>>` can be chained. Values may be separated by spaces or new lines:

```cpp
#include <iostream>

int main() {
    int width = 0, height = 0;
    std::cout << "Width and height: ";
    std::cin >> width >> height;
    std::cout << "Area: " << width * height << "\n";
    return 0;
}
```

```console
Width and height: 4 5
Area: 20
```

`>>` skips any leading spaces and new lines, then reads until the next space. That is convenient for numbers and single words.

## Whole lines with getline

Because `>>` stops at a space, it reads only the first word of "Amina Khan". `std::getline` reads the **whole line**, spaces included:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string full_name;
    std::cout << "Full name: ";
    std::getline(std::cin, full_name);
    std::cout << "Hello, " << full_name << "!\n";
    return 0;
}
```

```console
Full name: Amina Khan
Hello, Amina Khan!
```

## Mixing >> and getline

A classic trap: after `std::cin >> age`, the **Enter** the user pressed (a newline character) is still waiting in the input. A following `getline` reads that leftover newline and returns an empty string immediately. Skip whitespace with `std::ws` before `getline`:

```cpp
#include <iostream>
#include <string>

int main() {
    int age = 0;
    std::string city;
    std::cout << "Age: ";
    std::cin >> age;
    std::cout << "City: ";
    std::getline(std::cin >> std::ws, city);
    std::cout << age << " years old, from " << city << "\n";
    return 0;
}
```

```console
Age: 30
City: New York
30 years old, from New York
```

`std::cin >> std::ws` throws away the leftover newline and any spaces, so `getline` reads the real answer. (Older code uses `std::cin.ignore(...)` for the same purpose.)

## Reading from a string: stringstream

`std::istringstream` (from `<sstream>`) behaves exactly like `cin`, but reads from a string you give it. It is perfect for practising input handling, for parsing text from files, and for testing. Here the same reading code runs on fixed text, so its output is checked:

```cpp
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::istringstream input("30 New York\n7 Lahore\n");
    int age = 0;
    std::string city;
    while (input >> age && std::getline(input >> std::ws, city)) {
        std::cout << "[" << age << "] [" << city << "]\n";
    }
    return 0;
}
```

```text
[30] [New York]
[7] [Lahore]
```

The `while` loop keeps reading as long as both reads succeed; when the text runs out, the condition becomes false.

## When input goes wrong

If the user types `abc` where a number is expected, the read **fails**: the variable is set to 0, and `cin` enters a **fail state** in which every later read fails too, until you clear it. You can test whether a read worked by using the stream in a condition:

```cpp
#include <iostream>
#include <sstream>

int main() {
    std::istringstream input("abc");
    int age = -1;
    if (input >> age) {
        std::cout << "Read " << age << "\n";
    } else {
        std::cout << "Not a number (age is now " << age << ")\n";
    }
    return 0;
}
```

```text
Not a number (age is now 0)
```

### Asking again until the input is valid

The standard pattern: loop until a read succeeds and the value is in range. On failure, **clear** the error state and **discard** the rest of the bad line:

```cpp
#include <iostream>
#include <limits>

int main() {
    int tickets = 0;
    while (true) {
        std::cout << "How many tickets (1-10)? ";
        if (std::cin >> tickets && tickets >= 1 && tickets <= 10) {
            break;
        }
        if (std::cin.eof()) {
            std::cout << "\nNo input, stopping.\n";
            return 0;
        }
        std::cout << "Please enter a whole number from 1 to 10.\n";
        std::cin.clear();
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    }
    std::cout << "Booked " << tickets << " ticket(s).\n";
    return 0;
}
```

```console
How many tickets (1-10)? lots
Please enter a whole number from 1 to 10.
How many tickets (1-10)? 25
Please enter a whole number from 1 to 10.
How many tickets (1-10)? 3
Booked 3 ticket(s).
```

- `std::cin.clear()` resets the fail state so `cin` can be used again.
- `std::cin.ignore(max, '\n')` throws away everything up to and including the next newline, removing the bad text.
- `std::cin.eof()` detects the end of input (for example Ctrl+D or Ctrl+Z), so the loop cannot spin forever.

The same checks on fixed text show the logic step by step:

```cpp
#include <iostream>
#include <limits>
#include <sstream>

int main() {
    std::istringstream input("lots\n25\n3\n");
    int tickets = 0;
    while (true) {
        if (input >> tickets && tickets >= 1 && tickets <= 10) {
            break;
        }
        if (input.eof()) {
            return 1;
        }
        std::cout << "rejected\n";
        input.clear();
        input.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    }
    std::cout << "accepted " << tickets << "\n";
    return 0;
}
```

```text
rejected
rejected
accepted 3
```

## A safer approach: read lines, then convert

Many programmers prefer to read every answer as a whole line with `getline`, then convert it. This avoids leftover newlines entirely and lets you reject input such as `12abc`:

```cpp
#include <iostream>
#include <sstream>
#include <string>

bool parse_int(const std::string& text, int& out) {
    std::istringstream in(text);
    char extra;
    return (in >> out) && !(in >> extra);
}

int main() {
    std::string samples[] = {"42", "  7  ", "12abc", "", "-3"};
    for (const std::string& line : samples) {
        int value = 0;
        if (parse_int(line, value)) {
            std::cout << "'" << line << "' -> " << value << "\n";
        } else {
            std::cout << "'" << line << "' -> invalid\n";
        }
    }
    return 0;
}
```

```text
'42' -> 42
'  7  ' -> 7
'12abc' -> invalid
'' -> invalid
'-3' -> -3
```

`parse_int` succeeds only if the text contains a number and **nothing else** but spaces. In an interactive program you would call `std::getline(std::cin, line)` and then `parse_int(line, value)`. (Functions and the `&` in their parameters are explained in the functions chapter.)

## Reading until the input ends

To process an unknown amount of input, such as a list of numbers, loop while reading succeeds:

```cpp
#include <iostream>
#include <sstream>

int main() {
    std::istringstream input("12 7 30 5");
    int value = 0, count = 0, total = 0;
    while (input >> value) {
        total += value;
        count++;
    }
    std::cout << count << " numbers, total " << total << "\n";
    return 0;
}
```

```text
4 numbers, total 54
```

With `std::cin` instead of `input`, this loop reads numbers until the user signals the end of input (Ctrl+D on macOS/Linux, Ctrl+Z then Enter on Windows), or until the input is redirected from a file: `./sum < numbers.txt`.

## Common mistakes

- **Using `>>` for text with spaces**: use `getline`.
- **Mixing `>>` and `getline`** without skipping the leftover newline.
- **Not checking whether a read succeeded**, so later reads silently fail.
- **Forgetting `clear()` and `ignore()`** after bad input, causing an endless loop.
- **Using `std::cout >> x` or `std::cin << x`**: the arrows point toward where the data goes.

## Summary

- `std::cin >> variable` reads one value; chain `>>` for several.
- `std::getline(std::cin, line)` reads a whole line; use `std::cin >> std::ws` before it after `>>`.
- A failed read puts the stream in a fail state: test reads in conditions, then `clear()` and `ignore()`.
- `std::istringstream` reads from a string, useful for parsing and testing.
- Reading lines and converting them is the most robust way to handle user input.
