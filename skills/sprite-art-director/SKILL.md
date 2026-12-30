---
name: sprite-art-director
description: Review a new or revised pixel sprite against its brief and the game's existing sprites, and return ranked suggestions for the owner to accept or reject. Use after sprite-builder or any sprite revision.
---

# Review a sprite as the art director

## Start fresh

Review from the brief, the reference sprites, the new PNG and its measurement output only. Do not read the drawing session. If any of those inputs is missing, ask for it before judging.

## Look before you measure

View the new sprite beside two references at game size and at a whole-number enlargement with nearest-neighbour scaling. Use `tools/compare.html` for a previous version. Check in this order and stop at the first failure, because later checks depend on it:

1. **Silhouette.** Fill the sprite with one colour. Facing, action and the weight-bearing leg should still read.
2. **Scale and baseline.** Feet on the same row as the references, body height within one art pixel unless the brief says otherwise.
3. **Fit.** Palette, outline treatment, shading direction and detail density match the reference set.
4. **Noise.** Isolated bright pixels, part-transparent pixels and stray outline gaps. The measurement output counts these.

## Deliver suggestions, not edits

Return at most five suggestions, most important first. For each give the check it fails, where it is (frame and pixel area), what to change and how you will confirm the fix. Say which suggestions are taste and which are measurable. The owner decides which to apply. Do not redraw the sprite yourself.

End with one line: ready, ready after the listed fixes, or redraw the silhouette first.
