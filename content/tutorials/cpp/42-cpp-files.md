---
title: Reading and writing files
summary: Write text files with ofstream, read them line by line or value by value with ifstream, append, check for errors, parse CSV data, and manage paths with std::filesystem.
chapter: Standard library
minutes: 11
quiz:
  - q: "Which class writes text to a file?"
    kind: single
    options: ["std::ifstream", "std::ofstream", "std::cout"]
    correct: [1]
    explain: "o = output. ifstream reads (input)."
  - q: "How do you check whether a file opened successfully?"
    kind: single
    options: ["if (file)", "if (file == nullptr)", "file.exists()"]
    correct: [0]
    explain: "A stream converts to false when opening failed (e.g. missing file)."
  - q: "What happens to an existing file when you open it with a plain std::ofstream?"
    kind: single
    options: ["New text is added at the end", "Its contents are erased first", "Opening fails"]
    correct: [1]
    explain: "Use std::ios::app to append instead."
  - q: "When is a file stream closed?"
    kind: single
    options: ["Never automatically", "Automatically when the stream object goes out of scope", "Only when the program ends"]
    correct: [1]
    explain: "File streams follow RAII; close() is only needed to close early."
---
Programs need to keep data after they finish: saving settings, writing reports, logging events, loading a list of products or a saved game. C++ reads and writes files through **file streams** from `<fstream>`, which work exactly like `std::cout` and `std::cin`. If you can print with `<<` and read with `>>` and `getline`, you already know most of it. This page also covers error handling, CSV parsing and the `std::filesystem` library for working with paths and folders.

All examples write their own files first, so they run anywhere.

## Writing a file with ofstream

```cpp
#include <fstream>
#include <iostream>
#include <string>

int main() {
    std::ofstream out("notes.txt");
    if (!out) {
        std::cerr << "could not open notes.txt for writing\n";
        return 1;
    }
    out << "Shopping list\n";
    out << "- bread\n";
    out << "- milk x" << 2 << "\n";
    out.close();

    std::ifstream in("notes.txt");
    std::string line;
    while (std::getline(in, line)) {
        std::cout << line << "\n";
    }
    return 0;
}
```

```text
Shopping list
- bread
- milk x2
```

- `std::ofstream out("notes.txt");` opens (and creates) the file for **output**.
- `if (!out)` checks that it opened: a missing folder or no permission makes it fail.
- `out << ...` writes exactly as `std::cout` would print.
- Opening an existing file this way **erases** its contents first.

The file closes automatically when `out` goes out of scope (RAII). Calling `close()` is only needed when you want to close it early, as here, before reading the same file back.

## Reading a file line by line

`std::getline` in a `while` loop is the standard way to read a text file:

```cpp
#include <fstream>
#include <iostream>
#include <string>

int main() {
    {
        std::ofstream out("log.txt");
        out << "09:00 server started\n09:15 user login\n\n09:20 error: disk full\n";
    }
    std::ifstream in("log.txt");
    if (!in) {
        std::cerr << "log.txt not found\n";
        return 1;
    }
    std::string line;
    int count = 0, errors = 0;
    while (std::getline(in, line)) {
        if (line.empty()) continue;
        count++;
        if (line.find("error") != std::string::npos) {
            errors++;
            std::cout << "problem: " << line << "\n";
        }
    }
    std::cout << count << " entries, " << errors << " error(s)\n";
    return 0;
}
```

```text
problem: 09:20 error: disk full
3 entries, 1 error(s)
```

The loop stops automatically at the end of the file, when `getline` fails. The braces around the writing part make the `ofstream` close before reading starts.

## Reading values with >>

For files of numbers or words separated by spaces, `>>` reads one value at a time:

```cpp
#include <fstream>
#include <iostream>

int main() {
    {
        std::ofstream out("scores.txt");
        out << "72 95 58\n81 49\n88\n";
    }
    std::ifstream in("scores.txt");
    int score = 0, total = 0, n = 0;
    while (in >> score) {
        total += score;
        n++;
    }
    std::cout << n << " scores, average " << static_cast<double>(total) / n << "\n";
    return 0;
}
```

```text
6 scores, average 73.8333
```

Line breaks do not matter to `>>`; it skips any whitespace.

## Appending

To add to the end of a file instead of replacing it, open with `std::ios::app`. This is how log files grow:

```cpp
#include <fstream>
#include <iostream>
#include <string>

void log(const std::string& message) {
    std::ofstream out("app.log", std::ios::app);
    out << message << "\n";
}

int main() {
    std::ofstream("app.log");  // start with an empty file
    log("started");
    log("loaded 42 records");
    log("finished");
    std::ifstream in("app.log");
    std::string line;
    int n = 1;
    while (std::getline(in, line)) {
        std::cout << n++ << ": " << line << "\n";
    }
    return 0;
}
```

```text
1: started
2: loaded 42 records
3: finished
```

## Parsing CSV data

A common real task: read a CSV file, split each line on commas and convert the fields:

```cpp
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

struct Product {
    std::string name;
    double price = 0;
    int stock = 0;
};

int main() {
    {
        std::ofstream out("products.csv");
        out << "name,price,stock\n"
            << "Notebook,4.50,120\n"
            << "Pen,0.80,0\n"
            << "Backpack,25.00,12\n"
            << "Broken line\n";
    }

    std::ifstream in("products.csv");
    std::string line;
    std::getline(in, line);  // skip the header
    std::vector<Product> products;
    int line_no = 1;
    while (std::getline(in, line)) {
        line_no++;
        std::istringstream fields(line);
        Product p;
        std::string price, stock;
        if (std::getline(fields, p.name, ',') && std::getline(fields, price, ',') &&
            std::getline(fields, stock, ',')) {
            p.price = std::stod(price);
            p.stock = std::stoi(stock);
            products.push_back(p);
        } else {
            std::cout << "skipped line " << line_no << ": " << line << "\n";
        }
    }
    double value = 0;
    for (const auto& p : products) value += p.price * p.stock;
    std::cout << products.size() << " products, stock value " << value << "\n";
    return 0;
}
```

```text
skipped line 5: Broken line
3 products, stock value 840
```

Each line goes into a string stream and is split with `getline(fields, text, ',')`. Bad lines are reported instead of crashing the program. (This simple parser does not handle quoted fields containing commas; real CSV files with such fields need a proper CSV library.)

## Writing structured output

Writing a CSV or a report is just formatted output:

```cpp
#include <fstream>
#include <iomanip>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::pair<std::string, double>> totals = {{"North", 1520.5}, {"South", 980.0}, {"East", 2210.25}};
    {
        std::ofstream out("report.csv");
        out << "region,total\n" << std::fixed << std::setprecision(2);
        for (const auto& [region, total] : totals) {
            out << region << "," << total << "\n";
        }
    }
    std::ifstream in("report.csv");
    std::cout << in.rdbuf();
    return 0;
}
```

```text
region,total
North,1520.50
South,980.00
East,2210.25
```

`std::cout << in.rdbuf();` prints a whole file in one go, a handy trick for checking output.

## std::filesystem: paths and folders

C++17's `<filesystem>` handles paths, folders and file information portably across operating systems:

```cpp
#include <filesystem>
#include <fstream>
#include <iostream>

namespace fs = std::filesystem;

int main() {
    fs::path folder = "exports";
    fs::create_directories(folder);
    for (const char* name : {"jan.csv", "feb.csv", "notes.txt"}) {
        std::ofstream(folder / name) << "data\n";
    }

    std::cout << std::boolalpha << "exists: " << fs::exists(folder / "jan.csv") << "\n";
    fs::path p = folder / "jan.csv";
    std::cout << "file name: " << p.filename().string() << ", extension: " << p.extension().string()
              << ", size: " << fs::file_size(p) << " bytes\n";

    int csv_files = 0;
    for (const auto& entry : fs::directory_iterator(folder)) {
        if (entry.path().extension() == ".csv") csv_files++;
    }
    std::cout << csv_files << " CSV files in " << folder.string() << "\n";

    fs::remove_all(folder);
    std::cout << "cleaned up: " << !fs::exists(folder) << "\n";
    return 0;
}
```

```text
exists: true
file name: jan.csv, extension: .csv, size: 5 bytes
2 CSV files in exports
cleaned up: true
```

- `folder / name` joins paths with the right separator for the operating system.
- `exists`, `file_size`, `create_directories`, `remove` and `rename` manage files.
- `directory_iterator` lists a folder's contents (`recursive_directory_iterator` includes sub-folders).

## Binary files (a note)

Opening with `std::ios::binary` reads and writes raw bytes instead of text, used for images, audio and custom formats. Binary formats are compact but depend on details such as byte order, so text formats (CSV, JSON) are easier to share and debug.

## Common mistakes

- **Not checking whether the file opened**, then silently reading nothing.
- **Overwriting a file** by opening it without `std::ios::app`.
- **Using `while (!in.eof())`**, which processes the last line twice or reads garbage; loop on the read itself (`while (std::getline(in, line))`).
- **Hard-coding path separators** (`"data\\file.txt"`): use `std::filesystem::path` and `/`.
- **Reading and writing the same file at once** without closing in between.

## Summary

- `std::ofstream` writes with `<<`; `std::ifstream` reads with `>>` and `std::getline`.
- Check a stream after opening (`if (!file)`); streams close automatically at the end of their scope.
- Loop with `while (std::getline(in, line))` or `while (in >> value)`; never on `eof()`.
- `std::ios::app` appends; string streams split CSV lines into fields.
- `std::filesystem` joins paths, checks files and lists folders portably.
