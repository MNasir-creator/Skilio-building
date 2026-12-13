def justify(words, width):
    lines = []
    i = 0
    while i < len(words):
        j = i
        letters = 0
        while j < len(words) and letters + len(words[j]) + (j - i) <= width:
            letters += len(words[j])
            j += 1
        line = words[i:j]
        gaps = len(line) - 1
        if j == len(words) or gaps == 0:
            text = " ".join(line)
            lines.append(text + " " * (width - len(text)))
        else:
            spaces = width - letters
            each, extra = divmod(spaces, gaps)
            parts = []
            for k, word in enumerate(line[:-1]):
                parts.append(word + " " * (each + (1 if k < extra else 0)))
            parts.append(line[-1])
            lines.append("".join(parts))
        i = j
    return lines
