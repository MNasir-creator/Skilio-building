---
title: C++ strings
summary: Create, join, measure and access text with std::string.
chapter: Basics
minutes: 6
quiz:
  - q: "With `string s = \"Hello\";`, what is `s.length()`?"
    kind: single
    options: ["4", "5", "6"]
    correct: [1]
    explain: "length() (or size()) returns the number of characters: 5."
  - q: "With `string s = \"Hello\";`, what is `s[1]`?"
    kind: single
    options: ["'H'", "'e'", "'l'"]
    correct: [1]
    explain: "Indexes start at 0, so s[1] is the second character."
---
To use text, include `<string>` and use the `string` type.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string greeting = "Hello";
    cout << greeting << "\n";
    return 0;
}
```

## Joining strings

```cpp
string first = "Ada";
string last = "Lovelace";
string full = first + " " + last;
cout << full;   // Ada Lovelace
```

You cannot add a number directly to a string. Convert it first:

```cpp
int year = 1815;
string text = "Born in " + to_string(year);
```

## Length and characters

```cpp
string s = "Hello";
cout << s.length() << "\n";  // 5
cout << s[0] << "\n";        // H
s[0] = 'J';
cout << s << "\n";           // Jello
```

## Useful functions

```cpp
string s = "data science";
cout << s.substr(0, 4) << "\n";     // data
cout << s.find("sci") << "\n";      // 5 (position)
s.append("!");
cout << s << "\n";                  // data science!
```
