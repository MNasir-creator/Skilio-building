Write `shift_cipher(text, shift)` that moves every **letter** `shift` places forward in the alphabet, wrapping around from `z` to `a`.

- Keep uppercase letters uppercase and lowercase letters lowercase.
- Leave every other character (spaces, digits, punctuation) unchanged.
- `shift` can be negative (move backwards) or larger than 26.

**Example**

```python
shift_cipher("abc xyz", 3)     # "def abc"
shift_cipher("Hello, World!", 1) # "Ifmmp, Xpsme!"
```
