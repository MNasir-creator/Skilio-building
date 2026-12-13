def keypad_words(digits):
    letters = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl",
               "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    if not digits:
        return []
    words = [""]
    for d in digits:
        words = [w + ch for w in words for ch in letters[d]]
    return words
