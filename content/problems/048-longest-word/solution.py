def longest_word(sentence):
    best = ""
    for raw in sentence.split():
        word = raw.strip(".,!?")
        if len(word) > len(best):
            best = word
    return best
