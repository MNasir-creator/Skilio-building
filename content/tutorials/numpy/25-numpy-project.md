---
title: "Project: analyse exam results"
summary: Use the whole course on one realistic task - load and check exam data, clean errors and gaps, summarise subjects and students, grade, rank, compare and save a report.
chapter: Applied NumPy
minutes: 16
quiz:
  - q: "Why are impossible scores (above 100) turned into nan instead of deleted?"
    kind: single
    options: ["To keep the table rectangular, with every student and subject in place", "nan is faster", "Deleting is not possible"]
    correct: [0]
    explain: "Deleting single cells would break the grid; nan marks them as missing."
  - q: "Which axis gives one average per subject when rows are students?"
    kind: single
    options: ["axis=0", "axis=1"]
    correct: [0]
    explain: "axis=0 collapses the students, leaving one value per subject column."
  - q: "Why compare students with z-scores per subject?"
    kind: single
    options: ["They are smaller numbers", "They put subjects with different difficulty on the same scale", "They remove missing values"]
    correct: [1]
    explain: "A 70 in a hard subject can be better than an 80 in an easy one."
  - q: "Which tool turned averages into letter grades?"
    kind: single
    options: ["np.select with conditions", "np.sort", "np.histogram"]
    correct: [0]
    explain: "np.select checks the grade boundaries in order."
---
This final page puts the whole NumPy course to work on one realistic task. You are helping a school analyse end-of-term exam results for one class: 12 students, 5 subjects. The head teacher wants to know:

1. How did each subject go? Which was hardest?
2. Who are the top students, and who needs support?
3. What grade does each student get?
4. Do results in different subjects go together?

As in any real project, the data has problems. You will follow the usual workflow: **load → check → clean → analyse → report**, naming the earlier pages as you use their tools. Each example starts by loading the data with a small function, so it can run on its own.

## Step 1: Load the data

The scores come from the school system as a CSV export. Here the text is built into the code; with a real file you would use `np.genfromtxt("results.csv", ...)` (saving and loading page).

```python
import io
import numpy as np

RESULTS_CSV = """student,maths,english,science,history,art
1,72,65,80,58,90
2,45,80,52,70,85
3,88,91,94,85,70
4,39,42,,50,65
5,95,78,99,82,60
6,60,75,68,-1,88
7,81,69,77,74,92
8,55,58,61,49,73
9,67,250,70,66,81
10,92,88,90,91,55
11,48,52,45,40,78
12,76,83,79,80,84
"""

def load():
    data = np.genfromtxt(io.StringIO(RESULTS_CSV), delimiter=",", skip_header=1)
    return data[:, 0].astype(int), data[:, 1:]

ids, scores = load()
subjects = np.array(["maths", "english", "science", "history", "art"])
print(scores.shape, scores.dtype)
print(scores[:4])
```

```text
(12, 5) float64
[[72. 65. 80. 58. 90.]
 [45. 80. 52. 70. 85.]
 [88. 91. 94. 85. 70.]
 [39. 42. nan 50. 65.]]
```

Rows are students and columns are subjects: a 12 × 5 table of floats. The first column (student ID) was split off into its own integer array.

## Step 2: Check before touching anything

Look for missing values and impossible scores (missing values and boolean masks pages):

```python
import io
import numpy as np

RESULTS_CSV = """student,maths,english,science,history,art
1,72,65,80,58,90
2,45,80,52,70,85
3,88,91,94,85,70
4,39,42,,50,65
5,95,78,99,82,60
6,60,75,68,-1,88
7,81,69,77,74,92
8,55,58,61,49,73
9,67,250,70,66,81
10,92,88,90,91,55
11,48,52,45,40,78
12,76,83,79,80,84
"""

def load():
    data = np.genfromtxt(io.StringIO(RESULTS_CSV), delimiter=",", skip_header=1)
    return data[:, 0].astype(int), data[:, 1:]

ids, scores = load()
subjects = np.array(["maths", "english", "science", "history", "art"])
missing = np.isnan(scores)
invalid = (scores < 0) | (scores > 100)
print("missing:", missing.sum(), "at", np.argwhere(missing).tolist())
print("invalid:", invalid.sum(), "at", np.argwhere(invalid).tolist())
for row, col in np.argwhere(missing | invalid):
    print(f"  student {ids[row]}, {subjects[col]}: {scores[row, col]}")
```

```text
missing: 1 at [[3, 2]]
invalid: 2 at [[5, 3], [8, 1]]
  student 4, science: nan
  student 6, history: -1.0
  student 9, english: 250.0
```

Three problems:

- Student 4 has no science score (absent).
- Student 6 has `-1` in history, the system's code for "not entered".
- Student 9 has 250 in English, almost certainly a typing error (25? 50?).

We cannot guess the right values, so all three become `nan` (missing). That keeps the table rectangular, and the `nan` functions will skip them. The report will list them so the teachers can fix the source data.

## Step 3: Clean

```python
import io
import numpy as np

RESULTS_CSV = """student,maths,english,science,history,art
1,72,65,80,58,90
2,45,80,52,70,85
3,88,91,94,85,70
4,39,42,,50,65
5,95,78,99,82,60
6,60,75,68,-1,88
7,81,69,77,74,92
8,55,58,61,49,73
9,67,250,70,66,81
10,92,88,90,91,55
11,48,52,45,40,78
12,76,83,79,80,84
"""

def load_clean():
    data = np.genfromtxt(io.StringIO(RESULTS_CSV), delimiter=",", skip_header=1)
    ids, scores = data[:, 0].astype(int), data[:, 1:].copy()
    scores[(scores < 0) | (scores > 100)] = np.nan
    return ids, scores

ids, scores = load_clean()
print("missing after cleaning:", np.isnan(scores).sum())
print("valid range:", np.nanmin(scores), "to", np.nanmax(scores))
print("scores per subject:", (~np.isnan(scores)).sum(axis=0))
```

```text
missing after cleaning: 3
valid range: 39.0 to 99.0
scores per subject: [12 11 11 11 12]
```

The cleaning is one line, thanks to a boolean mask, and it lives in a function so the same steps can run on next term's file.

## Step 4: How did each subject go?

Summarise each column with the `nan` aggregations (aggregations and statistics pages):

```python
import io
import numpy as np

RESULTS_CSV = """student,maths,english,science,history,art
1,72,65,80,58,90
2,45,80,52,70,85
3,88,91,94,85,70
4,39,42,,50,65
5,95,78,99,82,60
6,60,75,68,-1,88
7,81,69,77,74,92
8,55,58,61,49,73
9,67,250,70,66,81
10,92,88,90,91,55
11,48,52,45,40,78
12,76,83,79,80,84
"""

def load_clean():
    data = np.genfromtxt(io.StringIO(RESULTS_CSV), delimiter=",", skip_header=1)
    ids, scores = data[:, 0].astype(int), data[:, 1:].copy()
    scores[(scores < 0) | (scores > 100)] = np.nan
    return ids, scores

ids, scores = load_clean()
subjects = np.array(["maths", "english", "science", "history", "art"])
mean = np.nanmean(scores, axis=0)
median = np.nanmedian(scores, axis=0)
spread = np.nanstd(scores, axis=0)
pass_rate = np.nansum(scores >= 50, axis=0) / (~np.isnan(scores)).sum(axis=0)
print(f"{'subject':9}{'mean':>7}{'median':>8}{'std':>7}{'pass':>7}")
for i, name in enumerate(subjects):
    print(f"{name:9}{mean[i]:7.1f}{median[i]:8.1f}{spread[i]:7.1f}{pass_rate[i]:7.0%}")
print("hardest:", subjects[mean.argmin()], "| easiest:", subjects[mean.argmax()])
```

```text
subject     mean  median    std   pass
maths       68.2    69.5   18.2    75%
english     71.0    75.0   14.7    91%
science     74.1    77.0   16.2    91%
history     67.7    70.0   15.9    82%
art         76.8    79.5   11.6   100%
hardest: history | easiest: art
```

The pass rate divides the number of passes by the number of **valid** scores in each subject, so missing values do not count as failures.

## Step 5: Students: averages, ranking and grades

Average each row, rank the students and turn averages into grades (sorting and conditions pages):

```python
import io
import numpy as np

RESULTS_CSV = """student,maths,english,science,history,art
1,72,65,80,58,90
2,45,80,52,70,85
3,88,91,94,85,70
4,39,42,,50,65
5,95,78,99,82,60
6,60,75,68,-1,88
7,81,69,77,74,92
8,55,58,61,49,73
9,67,250,70,66,81
10,92,88,90,91,55
11,48,52,45,40,78
12,76,83,79,80,84
"""

def load_clean():
    data = np.genfromtxt(io.StringIO(RESULTS_CSV), delimiter=",", skip_header=1)
    ids, scores = data[:, 0].astype(int), data[:, 1:].copy()
    scores[(scores < 0) | (scores > 100)] = np.nan
    return ids, scores

ids, scores = load_clean()
average = np.nanmean(scores, axis=1)
grade = np.select(
    [average >= 85, average >= 70, average >= 55],
    ["A", "B", "C"],
    default="D",
)
fails = np.nansum(scores < 50, axis=1)
order = np.argsort(average)[::-1]
print("rank student  avg grade fails")
for rank, i in enumerate(order, start=1):
    print(f"{rank:4} {ids[i]:7} {average[i]:5.1f}   {grade[i]}     {fails[i]}")
values, counts = np.unique(grade, return_counts=True)
print(dict(zip(values.tolist(), counts.tolist())))
```

```text
rank student  avg grade fails
   1       3  85.6   A     0
   2      10  83.2   B     0
   3       5  82.8   B     0
   4      12  80.4   B     0
   5       7  78.6   B     0
   6       1  73.0   B     0
   7       6  72.8   B     0
   8       9  71.0   B     0
   9       2  66.4   C     1
  10       8  59.2   C     1
  11      11  52.6   D     3
  12       4  49.0   D     2
{'A': 1, 'B': 7, 'C': 2, 'D': 2}
```

Students 3 and 10 lead the class. Students 4 and 11 average under 55 and have failed two and three subjects: they need support. History is the hardest subject, only just below maths.

## Step 6: Fair comparisons with z-scores

A raw average treats every subject the same, but a 70 in a hard subject is a stronger result than a 70 in an easy one. Standardising each subject (broadcasting page) puts them on the same scale:

```python
import io
import numpy as np

RESULTS_CSV = """student,maths,english,science,history,art
1,72,65,80,58,90
2,45,80,52,70,85
3,88,91,94,85,70
4,39,42,,50,65
5,95,78,99,82,60
6,60,75,68,-1,88
7,81,69,77,74,92
8,55,58,61,49,73
9,67,250,70,66,81
10,92,88,90,91,55
11,48,52,45,40,78
12,76,83,79,80,84
"""

def load_clean():
    data = np.genfromtxt(io.StringIO(RESULTS_CSV), delimiter=",", skip_header=1)
    ids, scores = data[:, 0].astype(int), data[:, 1:].copy()
    scores[(scores < 0) | (scores > 100)] = np.nan
    return ids, scores

ids, scores = load_clean()
subjects = np.array(["maths", "english", "science", "history", "art"])
z = (scores - np.nanmean(scores, axis=0)) / np.nanstd(scores, axis=0)
overall = np.nanmean(z, axis=1)
print("top 3 by z-score:", ids[np.argsort(overall)[::-1][:3]])
best_subject = subjects[np.nanargmax(z, axis=1)]
for student, subject in zip(ids, best_subject):
    print(f"student {student:2}: strongest relative subject is {subject}")
```

```text
top 3 by z-score: [ 3 10  5]
student  1: strongest relative subject is art
student  2: strongest relative subject is art
student  3: strongest relative subject is english
student  4: strongest relative subject is art
student  5: strongest relative subject is science
student  6: strongest relative subject is art
student  7: strongest relative subject is art
student  8: strongest relative subject is art
student  9: strongest relative subject is art
student 10: strongest relative subject is history
student 11: strongest relative subject is art
student 12: strongest relative subject is english
```

`np.nanargmax` finds each student's **relatively** strongest subject, ignoring missing scores. Student 11, for example, struggles in most subjects but does relatively well in art: useful for a conversation about strengths, not just weaknesses.

## Step 7: Do subjects go together?

Correlation between subjects (statistics page) shows whether students who do well in one tend to do well in another. `np.corrcoef` cannot handle `nan`, so use only students with complete results:

```python
import io
import numpy as np

RESULTS_CSV = """student,maths,english,science,history,art
1,72,65,80,58,90
2,45,80,52,70,85
3,88,91,94,85,70
4,39,42,,50,65
5,95,78,99,82,60
6,60,75,68,-1,88
7,81,69,77,74,92
8,55,58,61,49,73
9,67,250,70,66,81
10,92,88,90,91,55
11,48,52,45,40,78
12,76,83,79,80,84
"""

def load_clean():
    data = np.genfromtxt(io.StringIO(RESULTS_CSV), delimiter=",", skip_header=1)
    ids, scores = data[:, 0].astype(int), data[:, 1:].copy()
    scores[(scores < 0) | (scores > 100)] = np.nan
    return ids, scores

ids, scores = load_clean()
subjects = np.array(["maths", "english", "science", "history", "art"])
complete = ~np.isnan(scores).any(axis=1)
corr = np.corrcoef(scores[complete].T)
print("students with complete results:", complete.sum())
print("        " + " ".join(f"{s[:5]:>6}" for s in subjects))
for name, row in zip(subjects, corr):
    print(f"{name:8}" + " ".join(f"{v:6.2f}" for v in row))
print("maths-science:", corr[0, 2].round(2), "| maths-art:", corr[0, 4].round(2))
```

```text
students with complete results: 9
         maths  engli  scien  histo    art
maths     1.00   0.62   0.97   0.79  -0.48
english   0.62   1.00   0.67   0.94  -0.38
science   0.97   0.67   1.00   0.79  -0.46
history   0.79   0.94   0.79   1.00  -0.41
art      -0.48  -0.38  -0.46  -0.41   1.00
maths-science: 0.97 | maths-art: -0.48
```

`scores[complete].T` puts subjects in rows, because `corrcoef` treats each row as one variable. Maths and science move together very strongly, while art goes the other way: students strong in the academic subjects are not the strongest artists in this class. With only 9 complete students, treat these as hints, not proof.

## Step 8: Report and save

Bring the key findings together and save the results for the school's spreadsheet (saving and loading page):

```python
import io
import numpy as np

RESULTS_CSV = """student,maths,english,science,history,art
1,72,65,80,58,90
2,45,80,52,70,85
3,88,91,94,85,70
4,39,42,,50,65
5,95,78,99,82,60
6,60,75,68,-1,88
7,81,69,77,74,92
8,55,58,61,49,73
9,67,250,70,66,81
10,92,88,90,91,55
11,48,52,45,40,78
12,76,83,79,80,84
"""

def load_clean():
    data = np.genfromtxt(io.StringIO(RESULTS_CSV), delimiter=",", skip_header=1)
    ids, scores = data[:, 0].astype(int), data[:, 1:].copy()
    problems = np.argwhere(np.isnan(data[:, 1:]) | (data[:, 1:] < 0) | (data[:, 1:] > 100))
    scores[(scores < 0) | (scores > 100)] = np.nan
    return ids, scores, problems

ids, scores, problems = load_clean()
subjects = np.array(["maths", "english", "science", "history", "art"])
average = np.nanmean(scores, axis=1)
subject_mean = np.nanmean(scores, axis=0)

print("TERM REPORT - CLASS SUMMARY")
print(f"- {len(ids)} students, {len(subjects)} subjects, class average {np.nanmean(scores):.1f}.")
print(f"- Hardest subject: {subjects[subject_mean.argmin()]} ({subject_mean.min():.1f}); "
      f"easiest: {subjects[subject_mean.argmax()]} ({subject_mean.max():.1f}).")
print(f"- Top student: {ids[average.argmax()]} ({average.max():.1f}).")
print(f"- Students needing support (average under 55): {ids[average < 55].tolist()}.")
print("- Data to check: " + "; ".join(f"student {ids[r]} {subjects[c]}" for r, c in problems) + ".")

table = np.column_stack([ids, average.round(1)])
np.savetxt("student_averages.csv", table, delimiter=",", fmt=["%d", "%.1f"], header="student,average", comments="")
print(open("student_averages.csv").read().splitlines()[:3])
```

```text
TERM REPORT - CLASS SUMMARY
- 12 students, 5 subjects, class average 71.6.
- Hardest subject: history (67.7); easiest: art (76.8).
- Top student: 3 (85.6).
- Students needing support (average under 55): [4, 11].
- Data to check: student 4 science; student 6 history; student 9 english.
['student,average', '1,73.0', '2,66.4']
```

The report states the findings, the numbers behind them and the data problems that need checking at the source.

## What you used

| Step | Tools |
|---|---|
| Load | `np.genfromtxt`, slicing, `astype` |
| Check and clean | `np.isnan`, boolean masks, `np.argwhere` |
| Summaries | `np.nanmean`, `np.nanmedian`, `np.nanstd`, `axis` |
| Grades and ranks | `np.select`, `np.argsort`, `np.unique` |
| Fair comparison | broadcasting, z-scores, `np.nanargmax` |
| Relationships | `np.corrcoef`, transposing |
| Report | `np.column_stack`, `np.savetxt` |

## Extend the project

- Weight the subjects (maths and English count double) with `np.average` and see if the ranking changes.
- Find students whose best and worst subjects differ by more than 40 points.
- Load the scores into Pandas (`pd.DataFrame(scores, columns=subjects)`) and compare how much shorter each step becomes.
- Simulate next term: add random changes with `rng.normal(0, 5, size=scores.shape)` and see how many grades change.

## Summary

- Real analysis follows a workflow: **load → check → clean → analyse → report**.
- Mark bad values as `nan` to keep the table's shape, and list them for correction.
- Use `axis` to switch between per-subject and per-student views.
- `np.select`, `argsort` and z-scores turn numbers into grades, rankings and fair comparisons.
- Report findings with the supporting numbers and the data problems you found.

Congratulations on finishing the NumPy course! You can now create, reshape, select, calculate, clean and analyse arrays: the foundation for Pandas, machine learning and scientific Python.
