## What the problem asks

Find all value-triples that sum to 0, without duplicates. `[-1, 0, 1]` should appear once even if `-1` appears twice in the input.

## The slow way

Try every group of three positions: O(n³).

## The idea: sort, fix one, two pointers for the rest

1. **Sort** the numbers. Now duplicates sit next to each other and we can use two pointers.
2. For each position `i`, fix `a = nums[i]`. We now need two numbers to the right that sum to `-a`.
3. Put `left` just after `i` and `right` at the end:
   - sum too small → move `left` right (bigger numbers),
   - sum too big → move `right` left (smaller numbers),
   - sum is 0 → record the triple, move both, and skip equal values so the same triple is not recorded again.
4. Skip `i` when `nums[i]` equals the previous value (same `a` would find the same triples).
5. If `nums[i] > 0`, stop: three numbers all bigger than 0 cannot sum to 0.

Because the list is sorted and we only look to the right, triples come out already in order.

## Walk through an example

Sorted: `[-4, -1, -1, 0, 1, 2]`

- `a = -4`: need 4 from `[-1, -1, 0, 1, 2]`: largest pair sum is 3 → none.
- `a = -1` (index 1): need 1 → `(-1, 2)` ✓ → `[-1, -1, 2]`; then `(0, 1)` ✓ → `[-1, 0, 1]`.
- `a = -1` (index 2): same value as before → skip.
- `a = 0`: need 0 from `[1, 2]` → none. `a = 1 > 0` → stop.

## Common mistakes

- Using a set of tuples to remove duplicates afterwards: works, but hides the logic and is slower.
- Forgetting to skip duplicate `a` values or duplicate `left` values.

## Full solution

```python
def zero_triples(numbers):
    nums = sorted(numbers)
    n = len(nums)
    result = []
    for i in range(n - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        if nums[i] > 0:
            break
        left, right = i + 1, n - 1
        while left < right:
            s = nums[i] + nums[left] + nums[right]
            if s < 0:
                left += 1
            elif s > 0:
                right -= 1
            else:
                result.append([nums[i], nums[left], nums[right]])
                left += 1
                right -= 1
                while left < right and nums[left] == nums[left - 1]:
                    left += 1
    return result
```

## How fast is it?

- **Time:** O(n²): for each fixed number, the two-pointer walk is O(n).
- **Extra memory:** O(n) for the sorted copy.
