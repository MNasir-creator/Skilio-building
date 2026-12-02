---
title: C++ loops
summary: while, do-while, for, break and continue.
chapter: Control flow
minutes: 7
quiz:
  - q: "How many times does `for (int i = 0; i < 3; i++)` run its body?"
    kind: single
    options: ["2", "3", "4"]
    correct: [1]
    explain: "i takes the values 0, 1 and 2."
  - q: "Which loop always runs its body at least once?"
    kind: single
    options: ["while", "for", "do-while"]
    correct: [2]
    explain: "do-while checks the condition after running the body."
---
## while

```cpp
int i = 1;
while (i <= 3) {
    cout << i << "\n";
    i++;
}
```

## do-while

Runs the body **at least once**, then checks the condition:

```cpp
int n = 10;
do {
    cout << n << "\n";
    n++;
} while (n < 5);   // prints 10 once
```

## for

The most common loop when you know how many times to repeat:

```cpp
for (int i = 0; i < 5; i++) {
    cout << i << " ";
}
// 0 1 2 3 4
```

The three parts: **start** (`int i = 0`), **condition** (`i < 5`), **step** (`i++`).

## break and continue

```cpp
for (int i = 1; i <= 10; i++) {
    if (i == 6) break;        // stop at 6
    if (i % 2 == 0) continue; // skip even numbers
    cout << i << " ";
}
// 1 3 5
```

## Adding up numbers

```cpp
int total = 0;
for (int i = 1; i <= 100; i++) {
    total += i;
}
cout << total;   // 5050
```
