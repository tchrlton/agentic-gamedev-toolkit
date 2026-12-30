---
name: project-goals
description: Choose acceptance criteria for gameplay diagnostics and frame captures.
---

# Define a useful timing result

A developer should be able to run `node timing.mjs sample.json 60` offline and explain budget, misses, longest burst and p95 in milliseconds or frames as appropriate. Check `node --test timing.test.mjs` for edge cases.

For a player-facing claim, name a repeatable action, device, build, target rate and visible failure. Require a real capture on that route before calling a fix perceptible.
