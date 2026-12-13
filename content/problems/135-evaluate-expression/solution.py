def calculate(expression):
    text = expression.replace(" ", "")
    pos = 0

    def peek():
        return text[pos] if pos < len(text) else ""

    def expr():
        nonlocal pos
        value = term()
        while peek() in ("+", "-") and peek():
            op = text[pos]
            pos += 1
            right = term()
            value = value + right if op == "+" else value - right
        return value

    def term():
        nonlocal pos
        value = factor()
        while peek() in ("*", "/") and peek():
            op = text[pos]
            pos += 1
            right = factor()
            if op == "*":
                value *= right
            else:
                q = abs(value) // abs(right)
                value = q if (value >= 0) == (right > 0) else -q
        return value

    def factor():
        nonlocal pos
        if peek() == "-":
            pos += 1
            return -factor()
        if peek() == "+":
            pos += 1
            return factor()
        if peek() == "(":
            pos += 1
            value = expr()
            pos += 1
            return value
        start = pos
        while peek().isdigit():
            pos += 1
        return int(text[start:pos])

    return expr()
