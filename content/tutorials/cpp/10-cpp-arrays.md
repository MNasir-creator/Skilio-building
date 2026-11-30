---
title: C++ arrays and vectors
summary: Fixed-size arrays and growable vectors.
chapter: Data structures
minutes: 8
quiz:
  - q: "With `int nums[3] = {4, 8, 15};`, what is `nums[2]`?"
    kind: single
    options: ["8", "15", "Out of range"]
    correct: [1]
    explain: "Index 2 is the third element: 15."
  - q: "How do you add a value to the end of a vector `v`?"
    kind: single
    options: ["v.append(5);", "v.push_back(5);", "v += 5;"]
    correct: [1]
    explain: "push_back adds an element to the end of a vector."
---
## Arrays

An **array** holds a fixed number of values of the same type:

```cpp
#include <iostream>
using namespace std;

int main() {
    int scores[4] = {72, 95, 58, 81};
    cout << scores[0] << "\n";   // 72
    scores[2] = 60;
    for (int i = 0; i < 4; i++) {
        cout << scores[i] << " ";
    }
    return 0;
}
```

An array's size cannot change. Reading outside it (for example `scores[10]`) is a serious bug: C++ does not stop you.

## Range-based for

```cpp
for (int s : scores) {
    cout << s << " ";
}
```

## Vectors

A **vector** is a resizable array. Most modern C++ code prefers vectors:

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {3, 1, 2};
    nums.push_back(5);           // add to the end
    cout << nums.size() << "\n"; // 4
    cout << nums.at(1) << "\n";  // 1 (at() checks the range)
    for (int n : nums) cout << n << " ";
    return 0;
}
```

## Sorting a vector

```cpp
#include <algorithm>
sort(nums.begin(), nums.end());   // 1 2 3 5
```
