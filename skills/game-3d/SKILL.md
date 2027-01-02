---
name: game-3d
description: Author and export Blender game props, choose a real-time rendering or shader technique, or investigate a costly 3D scene. Use for game asset pipelines, procedural environments, effects and mobile rendering tradeoffs.
---

# Improve a 3D scene in play

Start from a player action and a camera position. For example, “At the bridge approach, the lantern must separate from the fog before the player commits to a turn.” Find the existing importer, renderer, target device and a nearby asset or effect that already works. Use the project's units, art direction and frame budget.

## Choose the smallest useful experiment

| Need | Start here | Compare |
|---|---|---|
| Author a mesh, fix a pivot or check a material | [Blender workflow and static export](references/blender.md) | Reimported size and silhouette next to the working asset |
| Place trees, tiles, terrain or scans | [World building](references/field-guide.md#world-building) | Same seed, route clearance and camera occlusion |
| Give a hit, surface or transition a distinctive look | [Effects and shaders](references/field-guide.md#effects-and-shaders) | First readable cue and how long it hides the next one |
| A scene stutters or objects pop out | [Rendering cost and visibility](references/field-guide.md#rendering-cost-and-visibility) | Same camera path, longest hitch and missing geometry |
| Touch, camera, audio or controls fight the presentation | [Interaction](references/field-guide.md#interaction) | One recorded gesture at two display sizes |
| Choose a renderer, prototype or package a build | [Engines and delivery](references/field-guide.md#engines-and-delivery) | One representative scene on the intended delivery path |

Read only the relevant section. Pick a reference for a specific decision. Identify whether it supplies an idea, an offline tool, an independent check or a runtime dependency. Before bringing code or assets into a build, check the exact version, license, attribution and platform support. A reference can be useful without an install.

## Check the result

- Hold the camera, input, seed and quality settings constant. Capture the baseline, change one thing and repeat. Check the weakest supported quality tier. If the target device is unavailable, label the proxy.
- For a visual change, compare at gameplay size and in motion. For performance, separate load and shader warm-up from steady play. Check frame times alongside the image so a missing pass cannot masquerade as a speedup.
- Return the changed artifact, reference and decision, repeatable check, observed difference and remaining uncertainty. Keep the old path available if evidence is inconclusive.
