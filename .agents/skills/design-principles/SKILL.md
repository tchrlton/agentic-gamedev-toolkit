---
name: design-principles
description: Resolve a tradeoff in gameplay diagnostics and frame captures.
---

# Protect the player signal

Start with what the player missed, such as a dodge during a stall. Prefer a diagnostic another engine can reproduce with a small capture. Keep engine-specific instrumentation in the caller.

A smoother average can hide a longer freeze. Report missed frames and the longest consecutive burst separately. Keep sample data visibly synthetic.
