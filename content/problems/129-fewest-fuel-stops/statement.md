A car starts at position `0` with `start_fuel` litres and uses 1 litre per kilometre. The target is `target` km away. `stations` is a list of `[position, litres]` sorted by position: stopping at a station adds all its litres to the tank (the tank has no limit).

Write `fewest_fuel_stops(target, start_fuel, stations)` that returns the fewest stops needed to reach the target, or `-1` if it is impossible. Arriving with exactly 0 litres is fine, at a station or at the target.

**Example**

```python
fewest_fuel_stops(100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]])  # 2
fewest_fuel_stops(100, 1, [[10, 100]])                                 # -1
```
