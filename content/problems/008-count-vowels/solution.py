def count_vowels(text):
    vowels = set("aeiouAEIOU")
    return sum(1 for ch in text if ch in vowels)
