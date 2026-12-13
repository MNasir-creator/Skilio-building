def missing_ticket(tickets):
    n = len(tickets)
    expected = n * (n + 1) // 2
    return expected - sum(tickets)
