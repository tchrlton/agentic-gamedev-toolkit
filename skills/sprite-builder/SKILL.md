---
name: sprite-builder
description: Draw or revise a pixel sprite from a brief, measure it against the project's own sprites, then hand it to a separate art review. Use when a character, prop or icon is missing or a sprite needs a new pose.
---

# Draw a sprite that matches the sprites already in the game

## Agree the brief

Write down the subject, action, facing, canvas size, palette and the three to five existing sprites it must sit beside. Those sprites are the reference set. Keep the game's own source grids, palettes and export pipeline. This skill adds a sprite and does not change the art direction.

## Choose a backend

Pick one and say which you used. Record it with the result so a later revision can repeat it.

- **aseprite**: draw with an Aseprite Lua script run through the batch CLI (`Aseprite -b --script draw.lua`). Keep the `.aseprite` source next to the PNG. Use this by default when Aseprite is installed.
- **blender**: render a low-resolution orthographic pose from a simple Blender rig as a reference, then draw clean pixels over it in Aseprite. Use this for difficult turns, foreshortening or several matching angles.
- **grid**: write the sprite as a text grid with a palette key and convert it with the project's existing grid exporter. Use this when the project already keeps source grids and has no Aseprite.

## Draw in passes

1. Block the silhouette in one colour at game size. Check facing and the weight-bearing foot before adding detail.
2. Align the feet with the reference set's baseline and match their body height to within one art pixel, unless the brief asks for a different scale.
3. Add the palette, shading and outline in the style of the reference set.
4. Export one frame per PNG for measurement. Measure a sprite sheet one cropped frame at a time.

## Measure against the references

From this toolkit, run `node sprite.mjs new.png --ref path/to/reference-frames`. It reports body size, rows below the feet, colour count, part-transparent pixels, isolated pixels and how much of the silhouette edge uses the darkest colour. It lists every measure outside the range the references span. Body size and foot gap are only compared when the canvases match.

A measure outside the range is a question, not a failure. Fix it or write down why the brief needs it. Numbers do not show whether the sprite reads well. That is the review's job.

## Hand off for review

Give the reviewer the brief, the reference files, the new PNG, the backend and the measurement output. Run [sprite-art-director](../sprite-art-director/SKILL.md) in a fresh context so it judges the drawing and not your reasoning. Open `tools/compare.html` to show the previous and new versions side by side with a draggable divider. Apply only the suggestions the owner accepts, then measure again.
