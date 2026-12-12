---
title: Two-dimensional arrays and grids
summary: Store tables and grids with 2D built-in arrays, std::array of arrays and vectors of vectors, loop over rows and columns, compute row and column totals, and work with neighbours on a game board.
chapter: Data structures
minutes: 10
quiz:
  - q: "In `int grid[3][4];`, how many rows and columns are there?"
    kind: single
    options: ["3 rows, 4 columns", "4 rows, 3 columns", "12 rows"]
    correct: [0]
    explain: "The first size is the rows, the second the columns."
  - q: "How do you create a 3 x 5 grid of zeros as a vector of vectors?"
    kind: single
    options: ["std::vector<std::vector<int>> g(3, std::vector<int>(5, 0));", "std::vector<int> g(3, 5);", "std::vector<int> g[3][5];"]
    correct: [0]
    explain: "An outer vector of 3 rows, each a vector of 5 zeros."
  - q: "Which index usually changes fastest in nested loops over a grid?"
    kind: single
    options: ["The row index (outer loop)", "The column index (inner loop)"]
    correct: [1]
    explain: "Looping row by row, column inside, follows the memory layout and is fastest."
  - q: "When checking the neighbours of cell (r, c), what must you check first?"
    kind: single
    options: ["Nothing", "That the neighbour's row and column are inside the grid", "That the cell is zero"]
    correct: [1]
    explain: "Edge cells have fewer neighbours; reading outside the grid is undefined behaviour."
---
Many kinds of data come as **grids**: a spreadsheet of sales per region and month, a seating plan, a chessboard, the pixels of an image, the map of a game level. C++ stores grids as **two-dimensional** collections: arrays of arrays, or vectors of vectors. This page shows both, the loops that process them, and the classic grid tasks of row and column totals and neighbour checks.

## Built-in 2D arrays

Give two sizes: rows first, then columns. Access elements with two indexes, `[row][col]`:

```cpp
#include <iostream>

int main() {
    int sales[3][4] = {
        {12, 15, 11, 14},
        {20, 18, 25, 22},
        { 7,  9,  6, 10},
    };
    std::cout << "row 1, col 2: " << sales[1][2] << "\n";
    sales[2][3] = 12;
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 4; c++) {
            std::cout << sales[r][c] << "\t";
        }
        std::cout << "\n";
    }
    return 0;
}
```

```text
row 1, col 2: 25
12	15	11	14	
20	18	25	22	
7	9	6	12	
```

The outer loop walks the rows; the inner loop walks the columns of the current row. In memory, a 2D array is stored **row by row** in one block, so looping in this order is also the fastest.

## Row and column totals

Two classic calculations: the total of each row (each region) and each column (each month):

```cpp
#include <iostream>

int main() {
    const int ROWS = 3, COLS = 4;
    int sales[ROWS][COLS] = {
        {12, 15, 11, 14},
        {20, 18, 25, 22},
        { 7,  9,  6, 10},
    };
    const char* regions[ROWS] = {"North", "South", "East"};

    int col_totals[COLS] = {};
    int grand_total = 0;
    for (int r = 0; r < ROWS; r++) {
        int row_total = 0;
        for (int c = 0; c < COLS; c++) {
            row_total += sales[r][c];
            col_totals[c] += sales[r][c];
        }
        grand_total += row_total;
        std::cout << regions[r] << ": " << row_total << "\n";
    }
    std::cout << "per month:";
    for (int c = 0; c < COLS; c++) std::cout << " " << col_totals[c];
    std::cout << "\ngrand total: " << grand_total << "\n";
    return 0;
}
```

```text
North: 52
South: 85
East: 32
per month: 39 42 42 46
grand total: 169
```

`const char*` is a C-style string, fine for fixed labels like these (the pointers page explains the `*`).

## std::array of std::array

The modern fixed-size version nests `std::array`. It knows its sizes and can be passed to functions without losing them:

```cpp
#include <array>
#include <iostream>

using Board = std::array<std::array<char, 3>, 3>;

void print(const Board& b) {
    for (const auto& row : b) {
        for (char cell : row) std::cout << cell << ' ';
        std::cout << "\n";
    }
}

int main() {
    Board board{};
    for (auto& row : board) row.fill('.');
    board[0][0] = 'X';
    board[1][1] = 'O';
    board[2][0] = 'X';
    print(board);
    std::cout << board.size() << " rows x " << board[0].size() << " cols\n";
    return 0;
}
```

```text
X . . 
. O . 
X . . 
3 rows x 3 cols
```

The `using Board = ...` alias keeps the long type readable. Range-based loops over rows, then cells, need no indexes at all.

## Vectors of vectors

When the size is only known while the program runs, use a vector of vectors. Create it with a row count and a "row template":

```cpp
#include <iostream>
#include <vector>

int main() {
    int rows = 4, cols = 6;
    std::vector<std::vector<int>> grid(rows, std::vector<int>(cols, 0));
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            grid[r][c] = r * c;
        }
    }
    for (const auto& row : grid) {
        for (int value : row) std::cout << value << "\t";
        std::cout << "\n";
    }
    return 0;
}
```

```text
0	0	0	0	0	0	
0	1	2	3	4	5	
0	2	4	6	8	10	
0	3	6	9	12	15	
```

Each row is its own vector, so rows can even have **different lengths** (a "jagged" array), useful for things like a triangle of numbers:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<std::vector<int>> pascal;
    for (int r = 0; r < 6; r++) {
        std::vector<int> row(r + 1, 1);
        for (int c = 1; c < r; c++) {
            row[c] = pascal[r - 1][c - 1] + pascal[r - 1][c];
        }
        pascal.push_back(row);
    }
    for (const auto& row : pascal) {
        for (int v : row) std::cout << v << " ";
        std::cout << "\n";
    }
    return 0;
}
```

```text
1 
1 1 
1 2 1 
1 3 3 1 
1 4 6 4 1 
1 5 10 10 5 1 
```

That is Pascal's triangle: each number is the sum of the two above it.

## Neighbours on a grid

Games and simulations often look at a cell's **neighbours**. Edge cells have fewer of them, so every neighbour must be checked to be inside the grid before reading it:

```cpp
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> field = {
        "*....",
        "..*..",
        ".....",
        "*...*",
    };
    const int rows = static_cast<int>(field.size());
    const int cols = static_cast<int>(field[0].size());
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (field[r][c] == '*') {
                std::cout << '*';
                continue;
            }
            int mines = 0;
            for (int dr = -1; dr <= 1; dr++) {
                for (int dc = -1; dc <= 1; dc++) {
                    int nr = r + dr, nc = c + dc;
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && field[nr][nc] == '*') {
                        mines++;
                    }
                }
            }
            std::cout << mines;
        }
        std::cout << "\n";
    }
    return 0;
}
```

```text
*2110
12*10
12121
*101*
```

This counts the mines around every square, as in the classic minesweeper puzzle. Here the grid is a vector of strings, since each row is just a line of characters. The two small loops over `dr` and `dc` visit the 8 surrounding cells (and the cell itself, which is never a mine at that point).

## Matrix operations

Mathematical **matrices** are 2D arrays too. Transposing swaps rows and columns:

```cpp
#include <iostream>
#include <vector>

using Matrix = std::vector<std::vector<int>>;

Matrix transpose(const Matrix& m) {
    Matrix t(m[0].size(), std::vector<int>(m.size()));
    for (std::size_t r = 0; r < m.size(); r++) {
        for (std::size_t c = 0; c < m[0].size(); c++) {
            t[c][r] = m[r][c];
        }
    }
    return t;
}

int main() {
    Matrix m = {{1, 2, 3}, {4, 5, 6}};
    for (const auto& row : transpose(m)) {
        for (int v : row) std::cout << v << " ";
        std::cout << "\n";
    }
    return 0;
}
```

```text
1 4 
2 5 
3 6 
```

For serious numerical work, libraries such as Eigen provide fast, well-tested matrix types.

## A flat alternative

For large grids, a single vector with `row * cols + col` indexing is faster and simpler to allocate than a vector of vectors, because all values are in one block:

```cpp
#include <iostream>
#include <vector>

int main() {
    const int rows = 3, cols = 4;
    std::vector<int> cells(rows * cols, 0);
    auto at = [&](int r, int c) -> int& { return cells[r * cols + c]; };
    at(1, 2) = 7;
    at(2, 3) = 9;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) std::cout << at(r, c) << " ";
        std::cout << "\n";
    }
    return 0;
}
```

```text
0 0 0 0 
0 0 7 0 
0 0 0 9 
```

The small `at` helper is a lambda (lambdas page). Image libraries store pixels exactly this way.

## Common mistakes

- **Swapping row and column indexes**, especially in non-square grids.
- **Reading neighbours outside the grid**: check bounds first.
- **Creating a vector of vectors with the wrong shape**, such as `(cols, std::vector<int>(rows))`.
- **Passing big grids by value**: use `const&`.
- **Looping column by column** over large grids, which is slower than row by row.

## Summary

- `int a[R][C]` is a fixed 2D array; access with `a[row][col]`.
- Process grids with nested loops: rows outside, columns inside.
- `std::array<std::array<T, C>, R>` is a safer fixed-size grid; a type alias keeps it readable.
- `std::vector<std::vector<T>> g(R, std::vector<T>(C))` is a resizable grid; rows can differ in length.
- Check bounds before reading neighbours; a flat vector with `r * cols + c` is a fast alternative.
