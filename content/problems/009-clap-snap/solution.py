def clap_snap(n):
    said = []
    for i in range(1, n + 1):
        word = ""
        if i % 3 == 0:
            word += "Clap"
        if i % 5 == 0:
            word += "Snap"
        said.append(word or str(i))
    return said
