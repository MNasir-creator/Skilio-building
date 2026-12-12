---
title: Searching and changing strings
summary: Find text with find and rfind, take parts with substr, insert, erase and replace text, split a line into words, trim spaces, convert case and use string_view.
chapter: Basics
minutes: 11
quiz:
  - q: "What does `s.find(\"cat\")` return if \"cat\" is not in s?"
    kind: single
    options: ["-1", "0", "std::string::npos"]
    correct: [2]
    explain: "npos is a special very large value meaning 'not found'."
  - q: "What is `std::string(\"Hello World\").substr(6, 3)`?"
    kind: single
    options: ["\"World\"", "\"Wor\"", "\" Wo\""]
    correct: [1]
    explain: "substr(start, length): 3 characters from index 6."
  - q: "Which call removes 2 characters starting at index 1?"
    kind: single
    options: ["s.erase(1, 2)", "s.remove(1, 2)", "s.delete(1, 2)"]
    correct: [0]
    explain: "erase(position, count)."
  - q: "How do you split \"a b c\" into words most simply?"
    kind: single
    options: ["s.split()", "Read words from a std::istringstream with >>", "std::split(s)"]
    correct: [1]
    explain: "std::string has no split; a string stream splits on whitespace."
  - q: "What does C++20's `s.starts_with(\"http\")` do?"
    kind: single
    options: ["Adds http to the start", "Tests whether s begins with http", "Finds the position of http"]
    correct: [1]
    explain: "starts_with and ends_with return a bool."
---
Real programs spend a lot of time working with text: checking whether an email contains `@`, pulling a file's extension out of its name, replacing placeholders in a template, splitting a line of a CSV file into fields. `std::string` has member functions for searching and editing, and a few patterns fill the gaps, such as splitting and trimming, which C++ does not provide directly. This page covers them all.

## Finding text: find and rfind

`find` returns the **index** of the first match, or the special value `std::string::npos` if there is none:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string email = "amina.khan@example.com";
    std::size_t at = email.find('@');
    std::cout << "@ at index " << at << "\n";
    std::cout << "first dot at " << email.find('.') << "\n";
    std::cout << "last dot at " << email.rfind('.') << "\n";
    std::cout << "'.com' at " << email.find(".com") << "\n";
    if (email.find("gmail") == std::string::npos) {
        std::cout << "not a gmail address\n";
    }
    return 0;
}
```

```text
@ at index 10
first dot at 5
last dot at 18
'.com' at 18
not a gmail address
```

- `find` searches from the start; `rfind` from the end.
- Both accept a single character or a string.
- Always compare the result with `std::string::npos` before using it as an index.

`find` also takes a starting position, which lets you find **every** occurrence:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string text = "the cat sat on the mat with the hat";
    std::size_t pos = text.find("the");
    int count = 0;
    while (pos != std::string::npos) {
        std::cout << "found at " << pos << "\n";
        count++;
        pos = text.find("the", pos + 1);
    }
    std::cout << count << " times\n";
    return 0;
}
```

```text
found at 0
found at 15
found at 28
3 times
```

### Quick checks: contains, starts_with, ends_with

C++20 added simple tests that return a `bool` (and C++23 adds `contains`):

```cpp
#include <iostream>
#include <string>

int main() {
    std::string url = "https://example.com/report.pdf";
    std::cout << std::boolalpha;
    std::cout << url.starts_with("https") << " " << url.ends_with(".pdf") << "\n";
    std::cout << (url.find("example") != std::string::npos) << "\n";
    return 0;
}
```

```text
true true
true
```

## Taking part of a string: substr

`substr(start, length)` returns a new string. Leave out the length to go to the end:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string email = "amina.khan@example.com";
    std::size_t at = email.find('@');
    std::string user = email.substr(0, at);
    std::string domain = email.substr(at + 1);
    std::cout << user << " | " << domain << "\n";

    std::string file = "holiday.photo.jpg";
    std::size_t dot = file.rfind('.');
    std::cout << "name: " << file.substr(0, dot) << ", extension: " << file.substr(dot + 1) << "\n";
    return 0;
}
```

```text
amina.khan | example.com
name: holiday.photo, extension: jpg
```

Splitting around a found position like this is one of the most common string patterns.

## Changing strings

These member functions change the string **in place**:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string s = "Hello World";
    s.insert(5, ",");
    std::cout << s << "\n";
    s.erase(0, 7);
    std::cout << s << "\n";
    s.replace(0, 5, "There");
    std::cout << s << "\n";
    s.append(" and everyone");
    std::cout << s << "\n";
    s.push_back('!');
    std::cout << s << "\n";
    s.pop_back();
    s.clear();
    std::cout << "[" << s << "] empty: " << std::boolalpha << s.empty() << "\n";
    return 0;
}
```

```text
Hello, World
World
There
There and everyone
There and everyone!
[] empty: true
```

| Function | Effect |
|---|---|
| `insert(pos, text)` | insert text before `pos` |
| `erase(pos, count)` | remove `count` characters from `pos` |
| `replace(pos, count, text)` | replace `count` characters with `text` |
| `append(text)` / `+=` | add to the end |
| `push_back(c)` / `pop_back()` | add or remove the last character |
| `clear()` | remove everything |

### Replace every occurrence

There is no `replace_all`, but a loop with `find` and `replace` does it:

```cpp
#include <iostream>
#include <string>

std::string replace_all(std::string text, const std::string& from, const std::string& to) {
    std::size_t pos = 0;
    while ((pos = text.find(from, pos)) != std::string::npos) {
        text.replace(pos, from.size(), to);
        pos += to.size();
    }
    return text;
}

int main() {
    std::string tpl = "Dear {name}, your order {id} has shipped. Thanks, {name}!";
    std::string out = replace_all(tpl, "{name}", "Chen");
    out = replace_all(out, "{id}", "#1042");
    std::cout << out << "\n";
    return 0;
}
```

```text
Dear Chen, your order #1042 has shipped. Thanks, Chen!
```

Moving `pos` past the inserted text prevents an endless loop when the replacement contains the search text.

## Splitting a string

`std::string` has no `split`. The simplest way to split on spaces is a string stream; for other separators, use `std::getline` with a delimiter:

```cpp
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

int main() {
    std::istringstream words_in("the quick  brown fox");
    std::string word;
    while (words_in >> word) {
        std::cout << "[" << word << "] ";
    }
    std::cout << "\n";

    std::istringstream csv("Amina,30,Lahore,,teacher");
    std::vector<std::string> fields;
    std::string field;
    while (std::getline(csv, field, ',')) {
        fields.push_back(field);
    }
    std::cout << fields.size() << " fields: ";
    for (const std::string& f : fields) {
        std::cout << "[" << f << "] ";
    }
    std::cout << "\n";
    return 0;
}
```

```text
[the] [quick] [brown] [fox] 
5 fields: [Amina] [30] [Lahore] [] [teacher] 
```

- `>>` splits on any amount of whitespace and skips empty words.
- `getline(stream, field, ',')` splits on a specific character and keeps empty fields, which matters for CSV data. (The `std::vector` that stores the fields is covered on the vectors page.)

## Trimming spaces

User input often has stray spaces. `find_first_not_of` and `find_last_not_of` locate the real text:

```cpp
#include <iostream>
#include <string>

std::string trim(const std::string& s) {
    const char* spaces = " \t\n\r";
    std::size_t start = s.find_first_not_of(spaces);
    if (start == std::string::npos) {
        return "";
    }
    std::size_t end = s.find_last_not_of(spaces);
    return s.substr(start, end - start + 1);
}

int main() {
    std::cout << "[" << trim("   hello world  \n") << "]\n";
    std::cout << "[" << trim("     ") << "]\n";
    return 0;
}
```

```text
[hello world]
[]
```

## Changing case

Convert each character with `std::toupper` or `std::tolower` from `<cctype>`. Comparing lowercase copies gives a case-insensitive comparison:

```cpp
#include <cctype>
#include <iostream>
#include <string>

std::string to_lower(std::string s) {
    for (char& c : s) {
        c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
    }
    return s;
}

int main() {
    std::string answer = "YeS";
    std::cout << to_lower(answer) << "\n";
    std::cout << std::boolalpha << (to_lower(answer) == "yes") << "\n";
    return 0;
}
```

```text
yes
true
```

This works for English letters. Full Unicode text (accents, other alphabets) needs a dedicated library such as ICU.

## Reversing and counting

Algorithms from `<algorithm>` work on strings too:

```cpp
#include <algorithm>
#include <iostream>
#include <string>

int main() {
    std::string word = "banana";
    std::cout << std::count(word.begin(), word.end(), 'a') << "\n";
    std::string reversed(word.rbegin(), word.rend());
    std::cout << reversed << "\n";
    std::sort(word.begin(), word.end());
    std::cout << word << "\n";
    return 0;
}
```

```text
3
ananab
aaabnn
```

`begin()` and `end()` mark the range of characters; the algorithms chapter explains them in detail.

## string_view: looking without copying

`std::string_view` (C++17) is a lightweight, read-only **view** of some characters. It does not copy them, so it is ideal for function parameters that only read text:

```cpp
#include <iostream>
#include <string>
#include <string_view>

int count_vowels(std::string_view text) {
    int count = 0;
    for (char c : text) {
        if (std::string_view("aeiouAEIOU").find(c) != std::string_view::npos) {
            count++;
        }
    }
    return count;
}

int main() {
    std::string sentence = "Programming in C++ is fun";
    std::cout << count_vowels(sentence) << " " << count_vowels("aeiou") << "\n";
    std::string_view first_word = std::string_view(sentence).substr(0, 11);
    std::cout << first_word << "\n";
    return 0;
}
```

```text
6 5
Programming
```

The same function accepts a `std::string` or a literal without copying. The catch: a `string_view` must not outlive the text it looks at, so do not return one that points into a temporary string.

## Common mistakes

- **Using `find`'s result without checking `npos`**: `substr(npos)` throws an exception.
- **Comparing `find` with `-1`**: it works by accident; compare with `std::string::npos`.
- **Wrong `substr` arguments**: the second one is a **length**, not an end index.
- **Replacing in a loop without advancing the position**, causing an endless loop.
- **Keeping a `string_view` to a string that no longer exists.**

## Summary

- `find` / `rfind` return an index or `std::string::npos`; C++20 adds `starts_with` and `ends_with`.
- `substr(start, length)` extracts text; `insert`, `erase`, `replace` and `append` edit in place.
- Split with a string stream (`>>`) or `std::getline(stream, field, ',')`; trim with `find_first_not_of`.
- Convert case character by character with `<cctype>`; `<algorithm>` can count, sort and reverse.
- `std::string_view` reads text without copying it.
