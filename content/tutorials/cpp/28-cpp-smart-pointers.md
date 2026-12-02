---
title: Smart pointers - unique_ptr and shared_ptr
summary: Own heap objects safely with std::unique_ptr and std::shared_ptr, create them with make_unique and make_shared, transfer ownership with move, break cycles with weak_ptr, and choose the right pointer.
chapter: Memory and pointers
minutes: 11
quiz:
  - q: "What happens to the object owned by a unique_ptr when the unique_ptr goes out of scope?"
    kind: single
    options: ["Nothing", "It is deleted automatically", "It leaks"]
    correct: [1]
    explain: "The unique_ptr's destructor deletes the object."
  - q: "Can a std::unique_ptr be copied?"
    kind: single
    options: ["Yes", "No, it can only be moved with std::move"]
    correct: [1]
    explain: "There is exactly one owner; ownership can be transferred, not shared."
  - q: "When is an object owned by shared_ptr deleted?"
    kind: single
    options: ["When the first shared_ptr is destroyed", "When the last shared_ptr owning it is destroyed", "Never"]
    correct: [1]
    explain: "shared_ptr keeps a reference count."
  - q: "What problem does weak_ptr solve?"
    kind: single
    options: ["Slow copying", "Reference cycles that would keep shared objects alive forever", "Null pointers"]
    correct: [1]
    explain: "A weak_ptr observes without owning, so it does not keep the object alive."
  - q: "Which smart pointer should be your default choice?"
    kind: single
    options: ["std::shared_ptr", "std::unique_ptr", "std::weak_ptr"]
    correct: [1]
    explain: "unique_ptr has no overhead and clear ownership; use shared_ptr only when ownership is genuinely shared."
---
The previous page showed the dangers of managing heap memory with `new` and `delete`. **Smart pointers** solve them. A smart pointer is an object that holds a pointer and **owns** the object it points to: when the smart pointer is destroyed, it deletes the object automatically. They live in the `<memory>` header and are the standard way to hold single heap objects in modern C++. You will see them throughout real codebases, especially when working with class hierarchies (polymorphism page).

## std::unique_ptr: one owner

A `std::unique_ptr` is the **only** owner of its object. Create it with `std::make_unique`:

```cpp
#include <iostream>
#include <memory>
#include <string>
#include <utility>

struct Document {
    std::string title;
    explicit Document(std::string t) : title(std::move(t)) {
        std::cout << "open " << title << "\n";
    }
    ~Document() {
        std::cout << "close " << title << "\n";
    }
};

int main() {
    {
        auto doc = std::make_unique<Document>("report.txt");
        std::cout << "editing " << doc->title << "\n";
    }   // doc goes out of scope: the Document is deleted here
    std::cout << "after the block\n";
    return 0;
}
```

```text
open report.txt
editing report.txt
close report.txt
after the block
```

- `std::make_unique<Document>("report.txt")` creates the object on the heap and wraps it.
- `doc->title` and `*doc` work just like a raw pointer.
- There is no `delete`: the object is destroyed when `doc` goes out of scope, even if the block is left early or by an exception.

A `unique_ptr` has the same size and speed as a raw pointer, so there is no reason to use raw owning pointers.

### Ownership moves, it is not copied

Because there is only one owner, a `unique_ptr` **cannot be copied**. Ownership can be **transferred** with `std::move`, leaving the original empty:

```cpp
#include <iostream>
#include <memory>
#include <utility>

int main() {
    auto first = std::make_unique<int>(42);
    // auto copy = first;            // error: unique_ptr cannot be copied
    auto second = std::move(first);  // ownership transferred
    std::cout << std::boolalpha;
    std::cout << "first owns something: " << (first != nullptr) << "\n";
    std::cout << "second owns " << *second << "\n";
    return 0;
}
```

```text
first owns something: false
second owns 42
```

After the move, `first` is `nullptr`. Functions can return `unique_ptr` by value to hand ownership to the caller:

```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>

struct Task {
    std::string name;
    int priority;
};

std::unique_ptr<Task> make_task(const std::string& name, int priority) {
    return std::make_unique<Task>(Task{name, priority});
}

int main() {
    std::vector<std::unique_ptr<Task>> tasks;
    tasks.push_back(make_task("write tests", 2));
    tasks.push_back(make_task("fix login bug", 1));
    for (const auto& t : tasks) {
        std::cout << t->priority << ": " << t->name << "\n";
    }
    return 0;
}
```

```text
2: write tests
1: fix login bug
```

A vector of `unique_ptr`s owns all its objects: when the vector is destroyed, every task is deleted.

### Passing to functions

A function that only **uses** an object should take a reference or a raw pointer, not a smart pointer. Pass the smart pointer itself only when the function takes part in ownership:

```cpp
#include <iostream>
#include <memory>
#include <utility>

void print_value(const int& value) {          // just uses it
    std::cout << "value: " << value << "\n";
}

void take_ownership(std::unique_ptr<int> p) { // becomes the owner
    std::cout << "now owning " << *p << "\n";
}                                             // deleted here

int main() {
    auto p = std::make_unique<int>(7);
    print_value(*p);
    take_ownership(std::move(p));
    std::cout << std::boolalpha << "p is empty: " << (p == nullptr) << "\n";
    return 0;
}
```

```text
value: 7
now owning 7
p is empty: true
```

## std::shared_ptr: shared ownership

Sometimes several parts of a program need to keep the same object alive, and none of them is clearly "the" owner. A `std::shared_ptr` keeps a **reference count**: copying it increases the count, destroying a copy decreases it, and the object is deleted when the count reaches zero:

```cpp
#include <iostream>
#include <memory>
#include <string>
#include <utility>

struct Image {
    std::string file;
    explicit Image(std::string f) : file(std::move(f)) {}
    ~Image() { std::cout << "freeing " << file << "\n"; }
};

int main() {
    std::shared_ptr<Image> a = std::make_shared<Image>("logo.png");
    std::cout << "owners: " << a.use_count() << "\n";
    {
        std::shared_ptr<Image> b = a;
        std::shared_ptr<Image> c = a;
        std::cout << "owners: " << a.use_count() << "\n";
    }
    std::cout << "owners: " << a.use_count() << "\n";
    a.reset();
    std::cout << "done\n";
    return 0;
}
```

```text
owners: 1
owners: 3
owners: 1
freeing logo.png
done
```

The image is freed only when the last owner (`a`) lets go. Create shared pointers with `std::make_shared`, which allocates the object and its counter together efficiently.

Shared ownership has costs: the reference count must be updated on every copy (atomically, so it is safe across threads), and it becomes harder to reason about **when** objects are destroyed. Use `shared_ptr` only when ownership is genuinely shared, such as a cache or a resource used by several independent components.

## std::weak_ptr: observing without owning

Two objects that hold `shared_ptr`s to **each other** form a **cycle**: their counts never reach zero, so they are never freed. A `std::weak_ptr` refers to a shared object **without** owning it. To use it, call `lock()`, which gives a `shared_ptr` if the object still exists:

```cpp
#include <iostream>
#include <memory>

int main() {
    std::weak_ptr<int> observer;
    {
        auto owner = std::make_shared<int>(99);
        observer = owner;
        if (auto locked = observer.lock()) {
            std::cout << "still alive: " << *locked << "\n";
        }
    }
    std::cout << std::boolalpha << "expired: " << observer.expired() << "\n";
    if (!observer.lock()) {
        std::cout << "object is gone\n";
    }
    return 0;
}
```

```text
still alive: 99
expired: true
object is gone
```

A typical use: a child keeps a `weak_ptr` to its parent, while the parent owns its children with `shared_ptr` (or `unique_ptr`).

## Choosing a pointer

| Situation | Use |
|---|---|
| A local object, a member, a value in a container | no pointer: a plain object |
| A single heap object with one clear owner | `std::unique_ptr` |
| Objects of different derived classes in a container | `std::vector<std::unique_ptr<Base>>` |
| Ownership shared by several independent parts | `std::shared_ptr` |
| Referring to a shared object without keeping it alive | `std::weak_ptr` |
| Using an object owned by someone else | reference, or raw pointer if it can be null |

Start with `unique_ptr`. It is easy to convert a `unique_ptr` into a `shared_ptr` later if needed, but not the other way round.

## Common mistakes

- **Using `new` directly** instead of `make_unique` / `make_shared`.
- **Copying a `unique_ptr`**: use `std::move` to transfer ownership.
- **Using a `unique_ptr` after moving from it**: it is now null.
- **Using `shared_ptr` everywhere "to be safe"**, which hides ownership and adds overhead.
- **Cycles of `shared_ptr`**, which leak; break them with `weak_ptr`.

## Summary

- Smart pointers own heap objects and delete them automatically: no manual `delete`.
- `std::unique_ptr` (via `std::make_unique`) has one owner, cannot be copied, and is moved with `std::move`.
- `std::shared_ptr` (via `std::make_shared`) counts owners and deletes the object when the last one goes.
- `std::weak_ptr` observes a shared object without owning it; `lock()` gives temporary access.
- Default to plain objects, then `unique_ptr`; use `shared_ptr` only for genuinely shared ownership.
