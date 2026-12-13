def capitalise_words(text):
    words = text.split(" ")
    fixed = [w[:1].upper() + w[1:].lower() for w in words]
    return " ".join(fixed)
