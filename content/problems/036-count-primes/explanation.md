## What the problem asks

Count the primes below `n`, quickly, even for big `n`.

## The slow way

For each number, try dividing by every number up to its square root. That is fine for small `n`, but slow for a million.

## The idea: the Sieve of Eratosthenes

Instead of testing each number, **cross out** the numbers that cannot be prime:

1. Make a list `is_prime` of `True` values for `0 .. n-1`, then mark 0 and 1 as not prime.
2. For each `p` starting at 2, if `p` is still marked prime, cross out its multiples: `p*p, p*p + p, p*p + 2p, ...`.
3. Whatever is still `True` at the end is prime. Count them.

**Why start at `p*p`?** Smaller multiples like `2p` or `3p` were already crossed out when we handled 2 and 3.

**Why stop when `p*p >= n`?** Any non-prime below `n` has a divisor no bigger than its square root, so it has already been crossed out.

## Walk through an example

n = 10: start with 2..9. p = 2 crosses out 4, 6, 8. p = 3 crosses out 9. Then 4 × 4 = 16 ≥ 10, stop. Left: 2, 3, 5, 7 → **4**.

## Common mistakes

- Counting `n` itself (the task says **smaller than** n).
- Treating 1 as a prime.
- Crossing out `p` itself (start at `p*p`, not at `p`).

## Full solution

```python
def count_primes(n):
    if n < 3:
        return 0
    is_prime = [True] * n
    is_prime[0] = is_prime[1] = False
    p = 2
    while p * p < n:
        if is_prime[p]:
            for multiple in range(p * p, n, p):
                is_prime[multiple] = False
        p += 1
    return sum(is_prime)
```

## How fast is it?

- **Time:** O(n log log n), which is almost linear.
- **Extra memory:** O(n) for the list of flags.
