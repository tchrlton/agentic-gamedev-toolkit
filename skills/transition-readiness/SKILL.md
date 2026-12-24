---
name: transition-readiness
description: Investigate long loads, frozen transitions and delayed player control.
---

# Investigate long loads, frozen transitions and delayed player control

## Establish the case

Mark request, first progress indication, first complete scene, first accepted input and first stable camera movement. Run a cold launch and a repeat load with the same save.

## Test the explanation

Follow a slow asset through read, decode, upload and activation. Test missing content with a disposable fixture. Watch for a progress bar reaching completion before controllers or collision are ready.

## Deliver evidence

Return a timing breakdown, the longest unresponsive interval and an error recovery check. Verify that cancelling or retrying cannot activate two scenes.
