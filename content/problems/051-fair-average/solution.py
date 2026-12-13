def fair_average(scores):
    total = sum(scores) - min(scores) - max(scores)
    return total / (len(scores) - 2)
