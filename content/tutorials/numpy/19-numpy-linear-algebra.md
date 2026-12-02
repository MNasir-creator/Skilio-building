---
title: Linear algebra basics
summary: Dot products and matrix multiplication with @, transposes, solving systems of equations, inverses and determinants, norms, and a least-squares line fit.
chapter: Applied NumPy
minutes: 12
quiz:
  - q: "What does `A @ B` compute?"
    kind: single
    options: ["Element-wise product", "Matrix multiplication", "Concatenation"]
    correct: [1]
    explain: "@ is matrix multiplication; * is element-wise."
  - q: "Shapes (2, 3) @ (3, 4) give which shape?"
    kind: single
    options: ["(2, 4)", "(3, 3)", "An error"]
    correct: [0]
    explain: "The inner sizes (3 and 3) must match; the result takes the outer sizes."
  - q: "What is the best way to solve Ax = b?"
    kind: single
    options: ["np.linalg.inv(A) @ b", "np.linalg.solve(A, b)", "b / A"]
    correct: [1]
    explain: "solve is faster and more accurate than computing the inverse."
  - q: "What does `np.dot([1, 2, 3], [4, 5, 6])` give?"
    kind: single
    options: ["[4 10 18]", "32", "21"]
    correct: [1]
    explain: "1*4 + 2*5 + 3*6 = 32."
  - q: "What does np.linalg.norm(v) measure for a vector v?"
    kind: single
    options: ["Its length", "Its number of elements", "Its largest value"]
    correct: [0]
    explain: "The default is the Euclidean length: the square root of the sum of squares."
---
**Linear algebra** is the maths of vectors and matrices: lists and tables of numbers combined with special rules. It sounds abstract, but you use it constantly without noticing: a shopping bill is a dot product, a spreadsheet of prices times quantities is a matrix multiplication, a trend line is a least-squares fit, and every machine-learning model is mostly matrix multiplications. NumPy's `@` operator and the `np.linalg` module handle all of this efficiently. This page explains the essentials with practical examples; no prior linear algebra is assumed.

## Vectors and the dot product

A **vector** is a 1D array. The **dot product** of two vectors multiplies matching elements and adds the results:

```python
import numpy as np

quantities = np.array([3, 1, 2])
prices = np.array([1.5, 12.0, 4.0])
print(quantities * prices)
print((quantities * prices).sum())
print(np.dot(quantities, prices))
print(quantities @ prices)
```

```text
[ 4.5 12.   8. ]
24.5
24.5
24.5
```

Three ways to the same answer: the bill is 3 × 1.5 + 1 × 12 + 2 × 4 = 24.5. `@` is the modern operator for dot products and matrix multiplication.

A weighted average is also a dot product:

```python
import numpy as np

scores = np.array([72, 85, 90])
weights = np.array([0.2, 0.3, 0.5])
print("final grade:", (scores @ weights).round(2))
```

```text
final grade: 84.9
```

## Matrix multiplication

A **matrix** is a 2D array. Multiplying a matrix by a vector takes the dot product of **each row** with the vector:

```python
import numpy as np

# rows: 3 customers, columns: quantities of 3 products
orders = np.array([
    [3, 1, 2],
    [0, 2, 5],
    [10, 0, 0],
])
prices = np.array([1.5, 12.0, 4.0])
print(orders @ prices)
```

```text
[24.5 44.  15. ]
```

One multiplication gives every customer's bill.

Multiplying two matrices takes the dot product of each **row** of the first with each **column** of the second. Here, two price lists (normal and sale) are applied to all orders at once:

```python
import numpy as np

orders = np.array([
    [3, 1, 2],
    [0, 2, 5],
    [10, 0, 0],
])
price_lists = np.array([
    [1.5, 1.2],
    [12.0, 9.0],
    [4.0, 3.5],
])
bills = orders @ price_lists
print(bills)
print(orders.shape, "@", price_lists.shape, "->", bills.shape)
```

```text
[[24.5 19.6]
 [44.  35.5]
 [15.  12. ]]
(3, 3) @ (3, 2) -> (3, 2)
```

### The shape rule

For `A @ B`, the number of **columns of A** must equal the number of **rows of B**. The result has the rows of A and the columns of B:

```python
import numpy as np

A = np.ones((2, 3))
B = np.ones((3, 4))
print((A @ B).shape)
try:
    B @ A
except ValueError:
    print("(3, 4) @ (2, 3): inner sizes 4 and 2 do not match")
```

```text
(2, 4)
(3, 4) @ (2, 3): inner sizes 4 and 2 do not match
```

So matrix multiplication is **not commutative**: `A @ B` and `B @ A` are generally different, and one may not even exist.

### @ versus *

`*` multiplies element by element; `@` does matrix multiplication. Mixing them up is a very common bug:

```python
import numpy as np

A = np.array([[1, 2], [3, 4]])
B = np.array([[5, 6], [7, 8]])
print(A * B)
print(A @ B)
```

```text
[[ 5 12]
 [21 32]]
[[19 22]
 [43 50]]
```

## Transpose and identity

The **transpose** `.T` turns rows into columns. The **identity** matrix `np.eye(n)` acts like the number 1: multiplying by it changes nothing:

```python
import numpy as np

A = np.array([[1, 2, 3], [4, 5, 6]])
print(A.T)
print(A.T @ A)
I = np.eye(2)
print(np.allclose(I @ A, A))
```

```text
[[1 4]
 [2 5]
 [3 6]]
[[17 22 27]
 [22 29 36]
 [27 36 45]]
True
```

`A.T @ A` is a square, symmetric matrix that appears in statistics and least-squares fitting.

## Solving systems of equations

Linear algebra solves several equations at once. Suppose 2 pens and 3 notebooks cost 17, and 4 pens and 1 notebook cost 9. What does each cost?

- 2p + 3n = 17
- 4p + 1n = 9

Write the coefficients as a matrix and the totals as a vector, then call `np.linalg.solve`:

```python
import numpy as np

A = np.array([[2, 3], [4, 1]])
b = np.array([17, 9])
x = np.linalg.solve(A, b)
print(x)
print(np.allclose(A @ x, b))
```

```text
[1. 5.]
True
```

A pen costs 1 and a notebook 5. The check `A @ x == b` confirms it.

### Inverse and determinant

The **inverse** of a matrix undoes it, and the **determinant** tells you whether an inverse exists (it must not be 0):

```python
import numpy as np

A = np.array([[2.0, 3.0], [4.0, 1.0]])
print(np.linalg.det(A).round(6))
A_inv = np.linalg.inv(A)
print(A_inv.round(3))
print(np.allclose(A @ A_inv, np.eye(2)))
singular = np.array([[1.0, 2.0], [2.0, 4.0]])
print(np.linalg.det(singular).round(6))
try:
    np.linalg.solve(singular, [1, 2])
except np.linalg.LinAlgError as error:
    print("LinAlgError:", error)
```

```text
-10.0
[[-0.1  0.3]
 [ 0.4 -0.2]]
True
0.0
LinAlgError: Singular matrix
```

The second matrix has a determinant of 0: its second row is just twice the first, so the equations do not pin down a unique answer. Prefer `solve` over `inv(A) @ b`: it is faster and more accurate.

## Length and distance: norms

`np.linalg.norm` measures the **length** of a vector, and the distance between two points is the norm of their difference:

```python
import numpy as np

v = np.array([3.0, 4.0])
print(np.linalg.norm(v))
home = np.array([1.0, 2.0])
shop = np.array([4.0, 6.0])
print("distance:", np.linalg.norm(shop - home))
unit = v / np.linalg.norm(v)
print("unit vector:", unit, np.linalg.norm(unit))
```

```text
5.0
distance: 5.0
unit vector: [0.6 0.8] 1.0
```

Dividing by the norm gives a **unit vector** of length 1, which keeps only the direction. Normalising vectors is a key step in measuring how similar two texts or users are.

### Cosine similarity

The angle between two vectors measures how similar their **directions** are, ignoring size. It is widely used in recommendation systems and search:

```python
import numpy as np

def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

# hours spent on: python, sql, design
amina = np.array([10, 8, 0])
bilal = np.array([5, 4, 1])
chen = np.array([0, 1, 9])
print("amina-bilal:", cosine(amina, bilal).round(3))
print("amina-chen:", cosine(amina, chen).round(3))
```

```text
amina-bilal: 0.988
amina-chen: 0.069
```

Amina and Bilal have similar interests even though Amina spends more time overall; Chen's are quite different.

## Fitting a line: least squares

With more equations than unknowns (many data points, a line has only two parameters), there is usually no exact solution. **Least squares** finds the line that comes closest. Fit `score = a × hours + b`:

```python
import numpy as np

hours = np.array([2, 4, 5, 7, 8, 10])
score = np.array([50, 58, 61, 70, 72, 81])
X = np.column_stack([hours, np.ones_like(hours)])
(a, b), residuals, rank, _ = np.linalg.lstsq(X, score, rcond=None)
print(f"score = {a:.2f} * hours + {b:.2f}")
print("prediction for 6 hours:", round(a * 6 + b, 1))
print(np.polyfit(hours, score, deg=1).round(2))
```

```text
score = 3.83 * hours + 42.33
prediction for 6 hours: 65.3
[ 3.83 42.33]
```

Each extra hour of study adds about 3.8 points. The column of ones lets the model learn the intercept `b`. `np.polyfit` is a shortcut for fitting polynomials, and this exact calculation is what simple linear regression in scikit-learn does.

## Common mistakes

- **Using `*` when you mean `@`**, or the other way round.
- **Shape errors**: the inner sizes must match. Check `A.shape` and `B.shape`.
- **Computing `inv(A) @ b`** instead of `np.linalg.solve(A, b)`.
- **Solving a singular system**: check the determinant or catch `LinAlgError`.
- **Comparing results with `==`**: rounding errors are normal; use `np.allclose`.

## Summary

- The dot product (`a @ b`) multiplies matching elements and adds: bills, weighted averages.
- Matrix multiplication `A @ B` takes dot products of rows with columns; inner sizes must match.
- `np.linalg.solve` solves systems of equations; `det` and `inv` give the determinant and inverse.
- `np.linalg.norm` gives lengths and distances; cosine similarity compares directions.
- `np.linalg.lstsq` and `np.polyfit` fit lines and curves by least squares.
