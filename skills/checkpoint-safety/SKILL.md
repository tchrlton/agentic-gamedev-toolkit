---
name: checkpoint-safety
description: Check retry, respawn and save recovery for lost progress or duplicated state.
---

# Check retry, respawn and save recovery for lost progress or duplicated state

## Establish the case

Use disposable saves. List persistent progress, temporary combat state and consumables before crossing a checkpoint. Capture a known-good restore point.

## Test the explanation

Test death during transition, quit after reward and restart during simulated write failure. Restore twice and compare inventory, objective flags, spawn safety and control. Include a missing or older save. Never corrupt a real profile.

## Deliver evidence

Return a before-and-after state table. Block release for lost permanent progress or duplicated unique rewards. Verify a recovery path from the last good snapshot.
