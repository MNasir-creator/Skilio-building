## What the problem asks

Turn a messy path into the shortest equivalent one.

## The idea: a stack of folder names

Walking into a folder pushes its name; `..` pops the last one. That is exactly a stack.

1. Split the path on `/`. Extra slashes create empty strings, which we skip.
2. For each part:
   - `""` or `"."` → ignore,
   - `".."` → pop the last folder if there is one,
   - anything else → push it.
3. Join the stack with `/` and put a `/` in front.

## Walk through an example

`"/home//user/./docs/../pics/"` splits into `["", "home", "", "user", ".", "docs", "..", "pics", ""]`.

| part | stack |
| --- | --- |
| home | [home] |
| user | [home, user] |
| . | (ignored) |
| docs | [home, user, docs] |
| .. | [home, user] |
| pics | [home, user, pics] |

Result: `"/home/user/pics"`.

## Common mistakes

- Popping from an empty stack on `/..` (crash).
- Treating `...` as special: it is a normal folder name.
- Returning `""` instead of `"/"` when the stack is empty (`"/" + ""` handles it).

## Full solution

```python
def tidy_path(path):
    folders = []
    for part in path.split("/"):
        if part == "" or part == ".":
            continue
        if part == "..":
            if folders:
                folders.pop()
        else:
            folders.append(part)
    return "/" + "/".join(folders)
```

## How fast is it?

- **Time:** O(n) for a path of length n.
- **Extra memory:** O(n).
