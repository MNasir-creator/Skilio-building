---
title: C++ loops
summary: Repeat code with for, while and do-while loops, loop over collections with range-based for, count and accumulate, and avoid infinite loops and off-by-one errors.
chapter: Control flow
minutes: 11
quiz:
  - q: "How many times does `for (int i = 0; i < 5; i++)` run?"
    kind: single
    options: ["4", "5", "6"]
    correct: [1]
    explain: "i takes the values 0, 1, 2, 3, 4."
  - q: "Which loop always runs its body at least once?"
    kind: single
    options: ["for", "while", "do-while"]
    correct: [2]
    explain: "do-while checks the condition after the body."
  - q: "What does `for (int x : numbers)` do?"
    kind: single
    options: ["Loops over each element of numbers", "Counts to numbers", "Declares an array"]
    correct: [0]
    explain: "The range-based for loop visits every element in order."
  - q: "Which is a common cause of an infinite loop?"
    kind: single
    options: ["Forgetting to update the variable in the condition", "Using braces", "Using int"]
    correct: [0]
    explain: "If nothing changes, a true condition stays true forever."
---
Computers are good at repetition: adding up a thousand prices, checking every pixel of an image, asking again until the input is valid. **Loops** repeat a block of code. C++ has three classic loops (`for`, `while` and `do-while`) plus the **range-based for** loop for collections. This page covers each one, when to use it, and the common patterns of counting, summing and searching.

## The for loop

A `for` loop is ideal when you know how many times to repeat. Its header has three parts separated by semicolons:

```cpp
#include <iostream>

int main() {
    for (int i = 1; i <= 5; i++) {
        std::cout << "Lap " << i << "\n";
    }
    return 0;
}
```

```text
Lap 1
Lap 2
Lap 3
Lap 4
Lap 5
```

1. **Initialisation** `int i = 1`: runs once, before the loop.
2. **Condition** `i <= 5`: checked before each repetition; the loop stops when it is false.
3. **Update** `i++`: runs after each repetition.

The counter `i` exists only inside the loop.

### Counting patterns

```cpp
#include <iostream>

int main() {
    for (int i = 0; i < 5; i++) std::cout << i << " ";
    std::cout << "\n";
    for (int i = 10; i > 0; i -= 3) std::cout << i << " ";
    std::cout << "\n";
    for (int i = 1; i <= 1000; i *= 10) std::cout << i << " ";
    std::cout << "\n";
    return 0;
}
```

```text
0 1 2 3 4 
10 7 4 1 
1 10 100 1000 
```

The most common form is `for (int i = 0; i < n; i++)`, which runs exactly `n` times, with `i` from 0 to n − 1. That matches array indexes, which start at 0.

### Accumulating a result

Many loops build up a total, a product or a count:

```cpp
#include <iostream>

int main() {
    int sum = 0;
    long long factorial = 1;
    int multiples_of_3 = 0;
    for (int n = 1; n <= 10; n++) {
        sum += n;
        factorial *= n;
        if (n % 3 == 0) {
            multiples_of_3++;
        }
    }
    std::cout << "sum: " << sum << "\n";
    std::cout << "10! = " << factorial << "\n";
    std::cout << "multiples of 3: " << multiples_of_3 << "\n";
    return 0;
}
```

```text
sum: 55
10! = 3628800
multiples of 3: 3
```

Notice the starting values: 0 for a sum and a count, 1 for a product.

## The while loop

A `while` loop repeats **as long as** a condition is true. Use it when you do not know in advance how many repetitions are needed:

```cpp
#include <iostream>

int main() {
    double balance = 1000.0;
    int years = 0;
    while (balance < 2000.0) {
        balance *= 1.07;
        years++;
    }
    std::cout << "Doubled after " << years << " years: " << balance << "\n";
    return 0;
}
```

```text
Doubled after 11 years: 2104.85
```

The condition is checked **before** each repetition, so if it is false at the start, the body never runs.

Another classic: process the digits of a number one by one:

```cpp
#include <iostream>

int main() {
    int number = 90417;
    int digit_sum = 0;
    int digits = 0;
    while (number > 0) {
        digit_sum += number % 10;
        number /= 10;
        digits++;
    }
    std::cout << digits << " digits, sum " << digit_sum << "\n";
    return 0;
}
```

```text
5 digits, sum 21
```

`number % 10` gives the last digit, and `number / 10` removes it.

## The do-while loop

A `do-while` loop checks the condition **after** the body, so the body always runs at least once. It suits menus and "ask until valid" input:

```cpp
#include <iostream>
#include <sstream>

int main() {
    std::istringstream input("0\n-4\n7\n");
    int value = 0;
    do {
        std::cout << "Enter a positive number: ";
        input >> value;
        std::cout << value << "\n";
    } while (value <= 0);
    std::cout << "Accepted " << value << "\n";
    return 0;
}
```

```text
Enter a positive number: 0
Enter a positive number: -4
Enter a positive number: 7
Accepted 7
```

(The example reads from a string stream so its output can be shown; in a real program you would read from `std::cin`.) Note the semicolon after `while (...)`.

## Range-based for: looping over collections

To visit every element of an array, vector or string, the **range-based for** loop is the simplest and safest form, with no index to get wrong:

```cpp
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<double> prices = {4.5, 12.0, 3.25, 8.0};
    double total = 0.0;
    for (double p : prices) {
        total += p;
    }
    std::cout << "Total: " << total << "\n";

    std::vector<std::string> names = {"Amina", "Bilal", "Chen"};
    for (const std::string& name : names) {
        std::cout << "Hello, " << name << "\n";
    }
    return 0;
}
```

```text
Total: 27.75
Hello, Amina
Hello, Bilal
Hello, Chen
```

- `for (double p : prices)` gives a **copy** of each element: fine for numbers.
- `for (const std::string& name : names)` gives a **read-only reference**, avoiding a copy of each string. Use `const auto&` for anything larger than a number.
- To **change** the elements, use a non-const reference: `for (double& p : prices) p *= 1.1;`.

If you need the position as well, use a classic `for` with an index, or keep a counter.

## Searching with a loop

A loop combined with an `if` finds things. Here: the largest value and where it is:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> temps = {21, 25, 19, 31, 28, 24};
    int max_temp = temps[0];
    int max_day = 0;
    for (int day = 1; day < static_cast<int>(temps.size()); day++) {
        if (temps[day] > max_temp) {
            max_temp = temps[day];
            max_day = day;
        }
    }
    std::cout << "Hottest: " << max_temp << " on day " << max_day << "\n";
    return 0;
}
```

```text
Hottest: 31 on day 3
```

Starting with the first element (not 0) means the code also works when all values are negative. The algorithms chapter shows ready-made functions such as `std::max_element` that do this for you.

## Nested loops

A loop inside a loop runs the inner loop completely for **each** repetition of the outer loop. This is how you work with grids and tables:

```cpp
#include <iostream>

int main() {
    for (int row = 1; row <= 4; row++) {
        for (int col = 1; col <= 4; col++) {
            std::cout << row * col << "\t";
        }
        std::cout << "\n";
    }
    return 0;
}
```

```text
1	2	3	4	
2	4	6	8	
3	6	9	12	
4	8	12	16	
```

The inner body runs 4 × 4 = 16 times. Nested loops multiply the work, so a loop over 1,000 items inside another loop over 1,000 items does a million steps.

## Infinite loops

A loop whose condition never becomes false runs forever. The usual cause is forgetting to update the variable:

```cpp
int i = 0;
while (i < 10) {
    std::cout << i << "\n";
    // forgot i++ : this never ends
}
```

If your program seems stuck, press **Ctrl+C** in the terminal to stop it. Sometimes a deliberate endless loop is useful, such as `while (true)` for a game loop or menu, with a `break` to leave (next page).

## Off-by-one errors

The most common loop bug is running once too many or too few times:

```cpp
#include <iostream>

int main() {
    int count_a = 0, count_b = 0;
    for (int i = 0; i < 10; i++) count_a++;
    for (int i = 0; i <= 10; i++) count_b++;
    std::cout << count_a << " vs " << count_b << "\n";
    return 0;
}
```

```text
10 vs 11
```

`i < 10` starting from 0 runs 10 times; `i <= 10` runs 11 times. With arrays of size n, valid indexes are 0 to n − 1, so use `i < n`.

## Choosing a loop

| Situation | Loop |
|---|---|
| Visit every element of a collection | range-based `for` |
| Repeat a known number of times, or need the index | `for` |
| Repeat until something happens | `while` |
| Run at least once, then maybe repeat | `do-while` |

## Common mistakes

- **Off-by-one** errors with `<` versus `<=`.
- **Forgetting the update**, creating an infinite loop.
- **A stray semicolon** after the header: `for (...);` runs an empty body.
- **Changing a collection's size** while looping over it with range-based for.
- **Comparing a signed index with `size()`**: cast, or use `std::size_t` for the index.

## Summary

- `for (init; condition; update)` repeats a counted number of times.
- `while (condition)` repeats while a condition holds; `do { } while (condition);` runs at least once.
- Range-based `for (const auto& x : collection)` visits every element; use `&` to avoid copies or to modify.
- Accumulate with a starting value (0 for sums, 1 for products); search with an `if` inside the loop.
- Nested loops handle grids; watch for infinite loops and off-by-one errors.
