---
name: empirical-research
description: Test a disputed claim about gameplay diagnostics and frame captures.
---

# Distinguish a hitch from evenly spaced misses

At 100 fps compare [11, 9, 11, 9] with [11, 11, 9, 9] milliseconds via timing() in timing.mjs. Both should miss twice with the same p95. The second should show a burst of two instead of one. Reject an analyzer that cannot distinguish them.

For a performance change repeat the same input on one device in baseline, candidate, candidate, baseline order. Keep raw captures and note thermal drift. A synthetic example validates the calculation only.
