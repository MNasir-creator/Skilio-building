---
title: C++ user input
summary: Read values with cin and full lines with getline.
chapter: Basics
minutes: 5
quiz:
  - q: "Which operator reads input with cin?"
    kind: single
    options: ["<<", ">>", "->"]
    correct: [1]
    explain: "cout uses << to send output; cin uses >> to read input."
  - q: "Why use `getline(cin, name)` instead of `cin >> name` for a full name?"
    kind: single
    options: ["cin >> stops at the first space", "getline is faster", "cin cannot read text"]
    correct: [0]
    explain: "cin >> reads one word. getline reads the whole line including spaces."
---
`cin` reads input from the keyboard. It uses `>>`, the opposite direction of `cout`'s `<<`.

```cpp
#include <iostream>
using namespace std;

int main() {
    int age;
    cout << "Enter your age: ";
    cin >> age;
    cout << "Next year you will be " << age + 1 << "\n";
    return 0;
}
```

```text
Enter your age: 20
Next year you will be 21
```

## Several values

```cpp
int a, b;
cin >> a >> b;          // type: 3 4
cout << a + b;          // 7
```

## Whole lines with getline

`cin >>` stops reading at the first space. Use `getline` for text with spaces:

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string fullName;
    cout << "Full name: ";
    getline(cin, fullName);
    cout << "Hello, " << fullName << "!\n";
    return 0;
}
```
