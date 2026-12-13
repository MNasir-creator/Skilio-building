def squash(text):
    if not text:
        return text
    parts = []
    run_char, run_len = text[0], 1
    for ch in text[1:]:
        if ch == run_char:
            run_len += 1
        else:
            parts.append(f"{run_char}{run_len}")
            run_char, run_len = ch, 1
    parts.append(f"{run_char}{run_len}")
    squashed = "".join(parts)
    return squashed if len(squashed) < len(text) else text
