---
title: "Project: a student grade manager"
summary: Build a complete program step by step - load student records from a file, validate them, compute averages and grades with classes and algorithms, report statistics and save a results file.
chapter: Projects
minutes: 18
quiz:
  - q: "Why does the Student class keep its scores private and offer add_score?"
    kind: single
    options: ["To make the program faster", "So invalid scores (outside 0-100) can be rejected in one place", "Because vectors cannot be public"]
    correct: [1]
    explain: "Encapsulation keeps the class's rule always true."
  - q: "How are bad lines in the input file handled?"
    kind: single
    options: ["The program crashes", "They are skipped and reported, and the rest is processed", "They are silently ignored"]
    correct: [1]
    explain: "Real input is messy; report problems and keep going."
  - q: "Which algorithm puts the students in ranking order?"
    kind: single
    options: ["std::sort with a comparator on the average", "std::find", "std::accumulate"]
    correct: [0]
    explain: "A lambda comparator orders by average, highest first."
  - q: "Why does the program read and write through std::istream and std::ostream parameters?"
    kind: single
    options: ["They are faster", "The same functions work with files, string streams and the console, which makes testing easy", "They are required by C++"]
    correct: [1]
    explain: "Depending on the general stream types keeps the logic testable."
---
This project brings the course together in one realistic program. A teacher has a text file with each student's name and test scores and wants a report: each student's average and grade, a ranking, class statistics, and a results file for the school system. You will build it in steps, using classes, vectors, maps, string streams, algorithms, exceptions and file input and output.

The input file looks like this, with one student per line. Real data is messy, so it contains a few problems on purpose:

```csv
name,scores...
Amina Khan,88,92,79,95
Bilal Ahmed,72,65,80
Chen Wei,55,48,61,70
Dara Ali,91,94,89
Eman Noor,abc,70
Farah Malik,105,90
Gul Shah
```

## Step 1: the Student class

A student has a name and a list of scores. The class protects its rule (every score is from 0 to 100) and calculates the average and grade:

```cpp
#include <iostream>
#include <numeric>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

class Student {
public:
    explicit Student(std::string name) : name_(std::move(name)) {}

    void add_score(int score) {
        if (score < 0 || score > 100) {
            throw std::out_of_range("score " + std::to_string(score) + " is not between 0 and 100");
        }
        scores_.push_back(score);
    }

    const std::string& name() const { return name_; }
    const std::vector<int>& scores() const { return scores_; }

    double average() const {
        if (scores_.empty()) return 0.0;
        return std::accumulate(scores_.begin(), scores_.end(), 0.0) / static_cast<double>(scores_.size());
    }

    char grade() const {
        double avg = average();
        if (avg >= 85) return 'A';
        if (avg >= 70) return 'B';
        if (avg >= 55) return 'C';
        return 'F';
    }

private:
    std::string name_;
    std::vector<int> scores_;
};

int main() {
    Student s("Amina Khan");
    for (int score : {88, 92, 79, 95}) s.add_score(score);
    std::cout << s.name() << ": " << s.average() << " -> " << s.grade() << "\n";
    try {
        s.add_score(105);
    } catch (const std::out_of_range& e) {
        std::cout << "rejected: " << e.what() << "\n";
    }
    return 0;
}
```

```text
Amina Khan: 88.5 -> A
rejected: score 105 is not between 0 and 100
```

Note the `0.0` starting value in `std::accumulate`, so the sum is a `double` (standard algorithms page).

## Step 2: parsing one line

Each line is split on commas with a string stream. The function returns a `std::optional<Student>`: a student if the line is valid, nothing if not, with the reason written to an error message:

```cpp
#include <iostream>
#include <numeric>
#include <optional>
#include <sstream>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

class Student {
public:
    explicit Student(std::string name) : name_(std::move(name)) {}
    void add_score(int score) {
        if (score < 0 || score > 100) {
            throw std::out_of_range("score " + std::to_string(score) + " is not between 0 and 100");
        }
        scores_.push_back(score);
    }
    const std::string& name() const { return name_; }
    std::size_t count() const { return scores_.size(); }
private:
    std::string name_;
    std::vector<int> scores_;
};

std::optional<Student> parse_line(const std::string& line, std::string& error) {
    std::istringstream fields(line);
    std::string name;
    if (!std::getline(fields, name, ',') || name.empty()) {
        error = "missing name";
        return std::nullopt;
    }
    Student student(name);
    std::string field;
    while (std::getline(fields, field, ',')) {
        try {
            std::size_t used = 0;
            int score = std::stoi(field, &used);
            if (used != field.size()) throw std::invalid_argument("extra characters");
            student.add_score(score);
        } catch (const std::invalid_argument&) {
            error = "'" + field + "' is not a number";
            return std::nullopt;
        } catch (const std::out_of_range& e) {
            error = e.what();
            return std::nullopt;
        }
    }
    if (student.count() == 0) {
        error = "no scores";
        return std::nullopt;
    }
    return student;
}

int main() {
    for (std::string line : {"Bilal Ahmed,72,65,80", "Eman Noor,abc,70", "Farah Malik,105,90", "Gul Shah"}) {
        std::string error;
        if (auto s = parse_line(line, error)) {
            std::cout << "ok: " << s->name() << " with " << s->count() << " scores\n";
        } else {
            std::cout << "bad: " << line << " (" << error << ")\n";
        }
    }
    return 0;
}
```

```text
ok: Bilal Ahmed with 3 scores
bad: Eman Noor,abc,70 ('abc' is not a number)
bad: Farah Malik,105,90 (score 105 is not between 0 and 100)
bad: Gul Shah (no scores)
```

The parser checks every field: a name must exist, every score must be a whole number with nothing extra, within range, and there must be at least one score. Anything else becomes a clear error message instead of a crash.

## Step 3: the complete program

Now the pieces come together. The program writes the sample file (so the example runs anywhere), loads it, reports problems, ranks the students, computes class statistics and saves the results:

```cpp
#include <algorithm>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <map>
#include <numeric>
#include <optional>
#include <sstream>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

class Student {
public:
    explicit Student(std::string name) : name_(std::move(name)) {}
    void add_score(int score) {
        if (score < 0 || score > 100) {
            throw std::out_of_range("score " + std::to_string(score) + " is not between 0 and 100");
        }
        scores_.push_back(score);
    }
    const std::string& name() const { return name_; }
    std::size_t count() const { return scores_.size(); }
    double average() const {
        return std::accumulate(scores_.begin(), scores_.end(), 0.0) / static_cast<double>(scores_.size());
    }
    int best() const { return *std::max_element(scores_.begin(), scores_.end()); }
    char grade() const {
        double avg = average();
        if (avg >= 85) return 'A';
        if (avg >= 70) return 'B';
        if (avg >= 55) return 'C';
        return 'F';
    }
private:
    std::string name_;
    std::vector<int> scores_;
};

std::optional<Student> parse_line(const std::string& line, std::string& error) {
    std::istringstream fields(line);
    std::string name;
    if (!std::getline(fields, name, ',') || name.empty()) {
        error = "missing name";
        return std::nullopt;
    }
    Student student(name);
    std::string field;
    while (std::getline(fields, field, ',')) {
        try {
            std::size_t used = 0;
            int score = std::stoi(field, &used);
            if (used != field.size()) throw std::invalid_argument("extra characters");
            student.add_score(score);
        } catch (const std::invalid_argument&) {
            error = "'" + field + "' is not a number";
            return std::nullopt;
        } catch (const std::out_of_range& e) {
            error = e.what();
            return std::nullopt;
        }
    }
    if (student.count() == 0) {
        error = "no scores";
        return std::nullopt;
    }
    return student;
}

std::vector<Student> load(std::istream& in, std::ostream& problems) {
    std::vector<Student> students;
    std::string line;
    std::getline(in, line);  // header
    int line_no = 1;
    while (std::getline(in, line)) {
        line_no++;
        if (line.empty()) continue;
        std::string error;
        if (auto s = parse_line(line, error)) {
            students.push_back(*s);
        } else {
            problems << "  line " << line_no << " skipped: " << error << "\n";
        }
    }
    return students;
}

void report(std::vector<Student> students, std::ostream& out) {
    std::sort(students.begin(), students.end(),
              [](const Student& a, const Student& b) { return a.average() > b.average(); });
    out << std::fixed << std::setprecision(1);
    out << "RANK  NAME           AVG   BEST  GRADE\n";
    for (std::size_t i = 0; i < students.size(); i++) {
        const Student& s = students[i];
        out << std::setw(4) << i + 1 << "  " << std::left << std::setw(13) << s.name() << std::right
            << std::setw(5) << s.average() << std::setw(6) << s.best() << "  " << s.grade() << "\n";
    }

    std::map<char, int> grade_counts;
    double total = 0;
    for (const Student& s : students) {
        grade_counts[s.grade()]++;
        total += s.average();
    }
    out << "class average: " << total / static_cast<double>(students.size()) << "\n";
    out << "grades:";
    for (const auto& [g, n] : grade_counts) out << " " << g << "=" << n;
    out << "\n";
    auto needs_help = std::count_if(students.begin(), students.end(),
                                    [](const Student& s) { return s.grade() == 'F'; });
    out << "students needing support: " << needs_help << "\n";
}

void save_results(const std::vector<Student>& students, const std::string& path) {
    std::ofstream out(path);
    out << "name,average,grade\n" << std::fixed << std::setprecision(1);
    for (const Student& s : students) {
        out << s.name() << "," << s.average() << "," << s.grade() << "\n";
    }
}

int main() {
    {
        std::ofstream sample("students.csv");
        sample << "name,scores...\n"
               << "Amina Khan,88,92,79,95\n"
               << "Bilal Ahmed,72,65,80\n"
               << "Chen Wei,55,48,61,70\n"
               << "Dara Ali,91,94,89\n"
               << "Eman Noor,abc,70\n"
               << "Farah Malik,105,90\n"
               << "Gul Shah\n";
    }

    std::ifstream in("students.csv");
    if (!in) {
        std::cerr << "cannot open students.csv\n";
        return 1;
    }
    std::ostringstream problems;
    std::vector<Student> students = load(in, problems);
    std::cout << "loaded " << students.size() << " students\n";
    if (!problems.str().empty()) {
        std::cout << "problems found:\n" << problems.str();
    }
    if (students.empty()) return 0;

    report(students, std::cout);
    save_results(students, "results.csv");

    std::ifstream check("results.csv");
    std::string first_line, second_line;
    std::getline(check, first_line);
    std::getline(check, second_line);
    std::cout << "saved results.csv, starting: " << second_line << "\n";
    return 0;
}
```

```text
loaded 4 students
problems found:
  line 6 skipped: 'abc' is not a number
  line 7 skipped: score 105 is not between 0 and 100
  line 8 skipped: no scores
RANK  NAME           AVG   BEST  GRADE
   1  Dara Ali      91.3    94  A
   2  Amina Khan    88.5    95  A
   3  Bilal Ahmed   72.3    80  B
   4  Chen Wei      58.5    70  C
class average: 77.7
grades: A=2 B=1 C=1
students needing support: 0
saved results.csv, starting: Amina Khan,88.5,A
```

## How the program is organised

| Piece | Responsibility | Course topics |
|---|---|---|
| `Student` | holds one student's data and enforces valid scores | classes, encapsulation, exceptions |
| `parse_line` | turns one line of text into a `Student`, or an error | string streams, `std::optional`, exceptions |
| `load` | reads a whole stream, collecting students and problems | input streams, vectors |
| `report` | ranks and summarises | `std::sort`, lambdas, `std::map`, `std::count_if`, `<iomanip>` |
| `save_results` | writes the CSV for other systems | file output |

Each function does one job and can be tested on its own. Because `load` and `report` take `std::istream&` and `std::ostream&`, they work just as well with files, the console or string streams, which is exactly how you would write automated tests for them (debugging and testing page).

## Extend the project

Try these changes, compiling with warnings and sanitizers as you go:

1. **Weighted scores:** make the last test count double. Only `average()` should need to change.
2. **Command-line arguments:** take the input and output file names from `main(int argc, char* argv[])`.
3. **Search:** let the user type a name and print that student's scores (`std::find_if`).
4. **Per-test statistics:** compute the average of each test across all students (careful: students have different numbers of scores).
5. **Split into files:** move `Student` into `student.h` / `student.cpp` and build with CMake (organising code page).
6. **Tests:** write checks for `parse_line` with good and bad lines, including boundaries like 0 and 100.

## Summary

- A real program combines a well-encapsulated class, careful input parsing, algorithms and file output.
- Validate input at the edges, report problems clearly, and keep processing the good data.
- Small functions with single responsibilities are easier to understand, test and change.
- Taking streams as parameters makes code reusable with files, the console and tests.
