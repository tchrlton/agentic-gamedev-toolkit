---
name: frame-timing
description: Diagnose stutter and uneven frame delivery on a repeatable route.
---

# Diagnose stutter and uneven frame delivery on a repeatable route

## Establish the case

Capture frame durations in milliseconds for a fixed camera route. Keep the first traversal separate from warmed runs. Match resolution, display mode, hardware and frame cap. Save the build, commit and any uncommitted changes with each capture. Run captures one at a time.

## Test the explanation

Compare the tail and longest uninterrupted run of misses. A steady average can hide consecutive misses. Compare only captures whose build is known. Align spikes with asset uploads, simulation and presentation traces before naming a cause.

## Deliver evidence

Report sample size, target, p95, misses and longest burst. Repeat the same route after changing one variable. In the toolkit checkout run node timing.mjs sample.json 60 for the JSON example. For large line-oriented captures, follow the native build instructions in the toolkit README.
