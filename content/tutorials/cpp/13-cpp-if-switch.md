---
title: C++ if, else and switch
summary: Make decisions with conditions and switch statements.
chapter: Control flow
minutes: 7
quiz:
  - q: "What happens if you forget `break` at the end of a `case`?"
    kind: single
    options: ["Nothing special", "Execution falls through into the next case", "The program will not compile"]
    correct: [1]
    explain: "Without break, the code of the following case runs too (fall-through)."
  - q: "With `int n = 0;`, what does `cout << (n > 0 ? \"pos\" : \"not pos\");` print?"
    kind: single
    options: ["pos", "not pos", "0"]
    correct: [1]
    explain: "The ternary operator picks the second value because n > 0 is false."
---
## if, else if, else

```cpp
#include <iostream>
using namespace std;

int main() {
    int marks = 65;

    if (marks >= 80) {
        cout << "Grade A\n";
    } else if (marks >= 60) {
        cout << "Grade B\n";
    } else {
        cout << "Grade C\n";
    }
    return 0;
}
```

```text
Grade B
```

The condition goes in **round brackets** and the block in **curly braces**.

## Short if (ternary operator)

```cpp
int n = 7;
string label = (n % 2 == 0) ? "even" : "odd";
cout << label;   // odd
```

## switch

`switch` compares one value against many fixed cases:

```cpp
int day = 3;
switch (day) {
    case 1:
        cout << "Monday";
        break;
    case 2:
        cout << "Tuesday";
        break;
    case 3:
        cout << "Wednesday";
        break;
    default:
        cout << "Another day";
}
```

Always end each case with `break`. Without it, execution **falls through** into the next case.
