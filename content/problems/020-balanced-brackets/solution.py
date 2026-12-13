def is_balanced(text):
    closing = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in closing:
            if not stack or stack[-1] != closing[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)
    return not stack
