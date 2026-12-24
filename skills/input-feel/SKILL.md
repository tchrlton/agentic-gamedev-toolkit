---
name: input-feel
description: Trace delayed controls, dropped taps and remapping problems.
---

# Trace delayed controls, dropped taps and remapping problems

## Establish the case

Record the input edge, first simulation tick consuming it and first displayed response. Check tap, hold, release, reversal and simultaneous inputs on the affected device. Repeat at two refresh rates.

## Test the explanation

Press immediately before a legal action, on its first legal tick and after its input window. Separate a discarded press from an accepted press hidden by anticipation. Check whether a queued action survives a pause or device swap by mistake.

## Deliver evidence

Report the device, observed delay per stage, intended buffering rule and a remapped-input regression check. Do not infer hardware latency from engine timestamps.
