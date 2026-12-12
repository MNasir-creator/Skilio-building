---
title: The stack, the heap and dynamic memory
summary: Where variables live, allocating memory with new and releasing it with delete, memory leaks, double deletes and dangling pointers, and why modern C++ lets containers and smart pointers manage memory for you.
chapter: Memory and pointers
minutes: 10
quiz:
  - q: "Where do ordinary local variables live?"
    kind: single
    options: ["On the heap", "On the stack", "In a file"]
    correct: [1]
    explain: "Locals are on the stack and are freed automatically when their scope ends."
  - q: "What must follow every `new` in manual memory management?"
    kind: single
    options: ["A matching delete", "Nothing", "A return"]
    correct: [0]
    explain: "Every new needs exactly one delete (and new[] needs delete[])."
  - q: "What is a memory leak?"
    kind: single
    options: ["Reading memory twice", "Allocated memory that is never freed", "A pointer to the stack"]
    correct: [1]
    explain: "The program keeps using more memory because it forgets to release it."
  - q: "What is the modern way to get a resizable array of 1000 ints?"
    kind: single
    options: ["new int[1000]", "std::vector<int>(1000)", "malloc"]
    correct: [1]
    explain: "vector manages its own heap memory safely."
---
So far, every variable has been created and destroyed automatically: it appears when its declaration runs and disappears at the end of its block. That covers most needs. Sometimes, though, a program needs memory whose size is only known at run time, or an object that must outlive the function that created it. For that, C++ can allocate memory **dynamically**, on the **heap**. This page explains how that works with `new` and `delete`, why doing it by hand is error-prone, and how modern C++ makes it safe.

## Two kinds of memory: stack and heap

**The stack** holds local variables and function parameters. It is very fast, and memory is released automatically when a function returns or a block ends. But it is limited in size (typically a few megabytes), and its objects cannot outlive their scope.

**The heap** (also called the free store) is a large pool of memory for objects created at run time. Heap objects live until they are explicitly released, so they can outlive the function that made them and can be as large as available memory allows.

```cpp
#include <iostream>
#include <vector>

int main() {
    int count = 3;                          // on the stack
    std::vector<int> values(1'000'000, 7);  // the vector object is on the stack,
                                            // its million elements are on the heap
    std::cout << count << " " << values.size() << " " << values.back() << "\n";
    return 0;
}                                           // both are released automatically here
```

```text
3 1000000 7
```

Notice that the vector already uses the heap for you, and frees it automatically. That is the modern way, and the reason you rarely need what follows.

## new and delete

`new` creates an object on the heap and returns a **pointer** to it. `delete` destroys it and releases the memory:

```cpp
#include <iostream>
#include <string>

int main() {
    int* number = new int(42);
    std::string* name = new std::string("Amina");
    std::cout << *number << " " << *name << " (" << name->size() << " letters)\n";
    delete number;
    delete name;
    number = nullptr;
    name = nullptr;
    return 0;
}
```

```text
42 Amina (5 letters)
```

Every `new` needs exactly **one** matching `delete`. Setting the pointers to `nullptr` afterwards is a habit that prevents accidental reuse.

### Dynamic arrays: new[] and delete[]

An array whose size is only known while running can be created with `new[]` and must be freed with `delete[]` (with brackets):

```cpp
#include <iostream>

int main() {
    int n = 5;
    int* squares = new int[n];
    for (int i = 0; i < n; i++) {
        squares[i] = i * i;
    }
    for (int i = 0; i < n; i++) std::cout << squares[i] << " ";
    std::cout << "\n";
    delete[] squares;
    return 0;
}
```

```text
0 1 4 9 16 
```

Mixing them up (`delete` on an array from `new[]`) is undefined behaviour. In modern code, `std::vector<int> squares(n);` does the same job with none of these risks.

## What goes wrong with manual memory

Manual memory management causes some of the most serious bugs in C++ programs.

### Memory leaks

Forgetting `delete`, or losing the only pointer to an object, leaves memory allocated that can never be freed. A program that leaks in a loop grows until it runs out of memory:

```cpp
void process_request() {
    int* buffer = new int[1000];
    // ... work with buffer ...
    if (/* something unusual */ false) {
        return;            // leak: the early return skips the delete
    }
    delete[] buffer;
}
```

Every early `return`, `break` or exception between `new` and `delete` is a chance to leak.

### Dangling pointers and double deletes

Using memory after `delete` (a **dangling pointer**) or deleting it twice is undefined behaviour, often causing crashes far away from the real mistake, or security holes:

```cpp
int* p = new int(5);
int* q = p;      // two pointers to the same object
delete p;
// *q = 10;      // use after free: undefined behaviour
// delete q;     // double delete: undefined behaviour
```

With two pointers to one object, it is unclear which one is responsible for deleting it. This question of **ownership** is the real problem.

## The solution: RAII

C++'s answer is a principle called **RAII** ("Resource Acquisition Is Initialisation"): tie the lifetime of a resource to an object, so that the object's **destructor** releases the resource automatically when the object goes out of scope, however the scope is left (normal end, early `return` or exception).

`std::vector` and `std::string` are RAII classes for memory. You can see the principle at work with a tiny class that announces its construction and destruction (classes are explained in the next chapter):

```cpp
#include <iostream>
#include <string>
#include <utility>

class Tracker {
public:
    explicit Tracker(std::string name) : name_(std::move(name)) {
        std::cout << "acquire " << name_ << "\n";
    }
    ~Tracker() {
        std::cout << "release " << name_ << "\n";
    }
private:
    std::string name_;
};

void work(bool stop_early) {
    Tracker t("buffer");
    if (stop_early) {
        std::cout << "returning early\n";
        return;
    }
    std::cout << "finished normally\n";
}

int main() {
    work(true);
    work(false);
    return 0;
}
```

```text
acquire buffer
returning early
release buffer
acquire buffer
finished normally
release buffer
```

The resource is released in both cases, without any `delete` in the function. The same mechanism works for files, network connections and locks.

## Modern guidelines

1. **Use containers** (`std::vector`, `std::string`, `std::map`...) for collections. They manage heap memory for you.
2. **Use smart pointers** (`std::unique_ptr`, `std::shared_ptr`, next page) when you need a single heap object.
3. **Avoid raw `new` and `delete`** in application code. If you write `new`, ask what will `delete` it, and let a smart pointer do it.
4. Raw pointers are fine for **observing** (pointing to something owned elsewhere), not for owning.

```cpp
#include <iostream>
#include <memory>
#include <vector>

int main() {
    int n = 4;
    std::vector<double> readings(n, 0.0);          // instead of new double[n]
    auto config = std::make_unique<int>(30);       // instead of new int(30)
    readings[2] = 21.5;
    std::cout << readings[2] << " " << *config << "\n";
    return 0;
}                                                  // everything freed automatically
```

```text
21.5 30
```

## Finding memory bugs

Tools catch memory errors that are otherwise very hard to see:

- **AddressSanitizer**: compile with `-fsanitize=address -g` (GCC and clang). The program then stops with a clear report at the first out-of-bounds access, use after free or double delete, and reports leaks at exit.
- **Valgrind** (Linux): runs your program and reports memory errors and leaks.

Using them while developing is one of the best habits a C++ programmer can have.

## Common mistakes

- **Forgetting `delete`**, especially on early returns: a memory leak.
- **Using memory after `delete`**, or deleting twice.
- **`delete` instead of `delete[]`** for arrays.
- **Returning a pointer to a local (stack) variable**, which disappears when the function returns.
- **Writing `new` at all** when a container or smart pointer would do.

## Summary

- Local variables live on the stack and are freed automatically; dynamic objects live on the heap.
- `new` / `delete` and `new[]` / `delete[]` manage heap memory by hand, with high risk of leaks, dangling pointers and double deletes.
- RAII ties resources to objects whose destructors release them automatically.
- Prefer containers and smart pointers; avoid raw `new` and `delete` in application code.
- AddressSanitizer and Valgrind find memory bugs.
