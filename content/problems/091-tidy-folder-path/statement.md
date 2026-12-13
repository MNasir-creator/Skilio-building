Write `tidy_path(path)` that simplifies an absolute Unix-style folder path:

- `/` separates folder names; several slashes in a row count as one,
- `.` means "this folder" (ignore it),
- `..` means "go up one folder" (at the root `/`, it does nothing),
- any other name (including `...`) is a normal folder name.

The result starts with `/`, has single slashes between names and no slash at the end (except the root itself, `"/"`).

**Example**

```python
tidy_path("/home//user/./docs/../pics/")  # "/home/user/pics"
tidy_path("/../")                         # "/"
```
