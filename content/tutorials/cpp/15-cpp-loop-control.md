---
title: break, continue and loop patterns
summary: Leave a loop early with break, skip an iteration with continue, exit nested loops cleanly, build menu loops, and use common patterns such as flags, sentinels and early exit.
chapter: Control flow
minutes: 10
quiz:
  - q: "What does break do inside a loop?"
    kind: single
    options: ["Skips to the next iteration", "Leaves the loop immediately", "Ends the program"]
    correct: [1]
    explain: "break exits the innermost loop (or switch)."
  - q: "What does continue do?"
    kind: single
    options: ["Leaves the loop", "Skips the rest of this iteration and moves to the next one", "Restarts the loop from the beginning"]
    correct: [1]
    explain: "The loop goes on with its next repetition."
  - q: "In nested loops, which loop does break leave?"
    kind: single
    options: ["All of them", "Only the innermost loop it is in", "The outermost loop"]
    correct: [1]
    explain: "Use a flag, a function with return, or restructuring to leave several loops."
  - q: "What is a sentinel value?"
    kind: single
    options: ["A special input value that means stop, such as 0 or -1", "The first value of a loop", "An error code"]
    correct: [0]
    explain: "Reading continues until the sentinel appears."
---
Loops normally run until their condition becomes false. Sometimes you need finer control: stop as soon as you find what you are looking for, skip items that do not matter, or leave a menu when the user chooses "quit". The `break` and `continue` statements give you that control. This page also collects the loop patterns that appear again and again in real programs.

## break: leave the loop

`break` exits the loop immediately, skipping any remaining repetitions:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> orders = {120, 45, 300, 80, 510, 60};
    int position = -1;
    for (int i = 0; i < static_cast<int>(orders.size()); i++) {
        if (orders[i] > 250) {
            position = i;
            break;
        }
    }
    if (position >= 0) {
        std::cout << "First big order at index " << position << ": " << orders[position] << "\n";
    } else {
        std::cout << "No big orders\n";
    }
    return 0;
}
```

```text
First big order at index 2: 300
```

Once the first order above 250 is found, there is no need to check the rest. Stopping early saves time on large data. The `-1` is a common way to say "not found yet".

## continue: skip to the next iteration

`continue` skips the rest of the current repetition and goes straight to the next one:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> readings = {12, -1, 15, 14, -1, 13};
    int total = 0, valid = 0;
    for (int r : readings) {
        if (r < 0) {
            continue;
        }
        total += r;
        valid++;
    }
    std::cout << valid << " valid readings, average "
              << static_cast<double>(total) / valid << "\n";
    return 0;
}
```

```text
4 valid readings, average 13.5
```

Invalid readings (`-1`) are skipped without wrapping the main logic in an extra `if`. In a `for` loop, `continue` still runs the update part (`i++`) before checking the condition again.

## Endless loops with break

`while (true)` with a `break` is a clean way to write loops whose exit point is in the middle, such as menus and games:

```cpp
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::istringstream input("add\nadd\nshow\nfoo\nquit\nadd\n");
    int count = 0;
    std::string command;
    while (true) {
        if (!(input >> command)) {
            break;
        }
        if (command == "quit") {
            std::cout << "Goodbye\n";
            break;
        }
        if (command == "add") {
            count++;
            std::cout << "Added (" << count << ")\n";
        } else if (command == "show") {
            std::cout << "Count is " << count << "\n";
        } else {
            std::cout << "Unknown command: " << command << "\n";
        }
    }
    return 0;
}
```

```text
Added (1)
Added (2)
Count is 2
Unknown command: foo
Goodbye
```

The commands come from a string here so the output can be shown; with `std::cin` it becomes an interactive menu. The last `add` is never processed because `quit` came first. The first `break` also stops the loop if the input ends unexpectedly, so the program can never get stuck.

## break inside a switch inside a loop

Inside a `switch`, `break` leaves the **switch**, not the loop. To leave the loop from a switch, use a flag (or `return` from a function):

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<char> keys = {'w', 'a', 'x', 'q', 'w'};
    bool running = true;
    for (std::size_t i = 0; i < keys.size() && running; i++) {
        switch (keys[i]) {
            case 'w': std::cout << "up\n"; break;
            case 'a': std::cout << "left\n"; break;
            case 'q': std::cout << "quit\n"; running = false; break;
            default: std::cout << "ignored " << keys[i] << "\n"; break;
        }
    }
    return 0;
}
```

```text
up
left
ignored x
quit
```

## Leaving nested loops

`break` only leaves the **innermost** loop. To stop several loops at once, the cleanest option is to put them in a function and `return`:

```cpp
#include <iostream>
#include <vector>

bool find_pair(const std::vector<int>& nums, int target, int& a, int& b) {
    for (std::size_t i = 0; i < nums.size(); i++) {
        for (std::size_t j = i + 1; j < nums.size(); j++) {
            if (nums[i] + nums[j] == target) {
                a = nums[i];
                b = nums[j];
                return true;
            }
        }
    }
    return false;
}

int main() {
    std::vector<int> nums = {8, 3, 11, 5, 7};
    int a = 0, b = 0;
    if (find_pair(nums, 12, a, b)) {
        std::cout << a << " + " << b << " = 12\n";
    }
    return 0;
}
```

```text
5 + 7 = 12
```

A boolean flag checked in both loop conditions works too. Some code uses `goto` to jump out of nested loops; it is legal, but functions and flags are easier to follow.

## Common loop patterns

### A flag: did anything match?

```cpp
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> users = {"amina", "bilal", "chen"};
    std::string wanted = "bilal";
    bool found = false;
    for (const auto& u : users) {
        if (u == wanted) {
            found = true;
            break;
        }
    }
    std::cout << wanted << (found ? " exists" : " not found") << "\n";
    return 0;
}
```

```text
bilal exists
```

### A sentinel: read until a stop value

```cpp
#include <iostream>
#include <sstream>

int main() {
    std::istringstream input("15 22 8 0 99");
    int value = 0, sum = 0;
    while (input >> value && value != 0) {
        sum += value;
    }
    std::cout << "sum before the 0: " << sum << "\n";
    return 0;
}
```

```text
sum before the 0: 45
```

The value 0 is the **sentinel**: it means "stop" and is not added. The 99 after it is never read.

### Processing in pairs: previous and current

Comparing each value with the one before is common for detecting changes:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> prices = {100, 104, 101, 101, 110};
    for (std::size_t i = 1; i < prices.size(); i++) {
        int change = prices[i] - prices[i - 1];
        std::cout << "day " << i << ": " << (change > 0 ? "+" : "") << change << "\n";
    }
    return 0;
}
```

```text
day 1: +4
day 2: -3
day 3: 0
day 4: +9
```

The loop starts at 1 so that `i - 1` is always a valid index.

### Retry with a limit

Real programs often retry an action (a network call, a password) a limited number of times:

```cpp
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> attempts = {"1234", "password", "s3cret!"};
    const std::string correct = "s3cret!";
    const int max_tries = 3;
    bool ok = false;
    for (int t = 0; t < max_tries && t < static_cast<int>(attempts.size()); t++) {
        if (attempts[t] == correct) {
            std::cout << "Logged in on try " << t + 1 << "\n";
            ok = true;
            break;
        }
        std::cout << "Wrong password (" << max_tries - t - 1 << " left)\n";
    }
    if (!ok) {
        std::cout << "Account locked\n";
    }
    return 0;
}
```

```text
Wrong password (2 left)
Wrong password (1 left)
Logged in on try 3
```

## Common mistakes

- **Expecting `break` to leave all nested loops**: it leaves only the innermost loop (or switch).
- **`break` inside a switch** when you meant to leave the surrounding loop.
- **Forgetting the update before `continue`** in a `while` loop, which skips it and loops forever.
- **Using many `break` and `continue` statements** in one loop, making the flow hard to follow.

## Summary

- `break` leaves the innermost loop or switch immediately; `continue` skips to the next iteration.
- `while (true)` with `break` suits menus and loops that exit in the middle.
- Leave nested loops by returning from a function or using a flag.
- Common patterns: found flags, sentinel values, comparing with the previous value, and limited retries.
