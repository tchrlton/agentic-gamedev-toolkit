# Game development resources

For CPU-heavy simulations, use [wasm-optimization](../skills/wasm-optimization/SKILL.md) to measure a bottleneck, compare scalar and SIMD builds, and verify the actual module.

For a hands-on timing lesson, [compare two dodge captures](../docs/dodge.md) and decide whether a fix is ready for a player test.

Choose a local skill by the symptom you see during play. These twelve original workflows cover the disciplines formerly bundled with the engineering toolkit. The right column links to pinned alternatives in [GameDev Craft by Nemanja Dragun](https://github.com/ndragun92/gamedev-craft). This toolkit ships only the local skills. Review the instructions and license before installing an external skill.

| Local skill | When to use it | GameDev Craft |
|---|---|---|
| [playability-audit](../skills/playability-audit/SKILL.md) | Prioritize gameplay problems when a build feels wrong but the cause is unclear | [audit](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-audit) |
| [motion-review](../skills/motion-review/SKILL.md) | Review character weight, contacts, transitions and loop seams from gameplay footage | [character-animation](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-character-animation) |
| [input-feel](../skills/input-feel/SKILL.md) | Trace delayed controls, dropped taps and remapping problems | [controls](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-controls) |
| [action-feedback](../skills/action-feedback/SKILL.md) | Make accepted, rejected and pending actions distinguishable to the player | [feedback](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-feedback) |
| [frame-timing](../skills/frame-timing/SKILL.md) | Diagnose stutter and uneven frame delivery on a repeatable route | [frame-pacing](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-frame-pacing) |
| [transition-readiness](../skills/transition-readiness/SKILL.md) | Investigate long loads, frozen transitions and delayed player control | [loading](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-loading) |
| [reward-droughts](../skills/reward-droughts/SKILL.md) | Analyze reward fairness, duplicate drops and long waits using the existing game rules | [loot](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-loot) |
| [first-session](../skills/first-session/SKILL.md) | Find where a new player loses the thread before the first independent success | [onboarding](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-onboarding) |
| [playtest-study](../skills/playtest-study/SKILL.md) | Plan a focused player study or interpret conflicting playtest observations | [playtesting](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-playtesting) |
| [checkpoint-safety](../skills/checkpoint-safety/SKILL.md) | Check retry, respawn and save recovery for lost progress or duplicated state | [recovery](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-recovery) |
| [release-rehearsal](../skills/release-rehearsal/SKILL.md) | Assess release readiness of a packaged game and its upgrade path | [shipping](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-shipping) |
| [scene-readability](../skills/scene-readability/SKILL.md) | Determine whether players can identify routes, hazards and interactable objects | [visual-readability](https://github.com/ndragun92/gamedev-craft/tree/81f8576c1e7e24d97fc2ea39621a369d3888f760/skills/gamedev-craft-visual-readability) |

## Checking a change in play

Use [playthrough-qa](../skills/playthrough-qa/SKILL.md) to play a scripted route through a changed build and attach screenshots of each checked state to the pull request.

## Writing for games

Use [game-writing](../skills/game-writing/SKILL.md) for game READMEs, player instructions, interface text, and story copy. Check the wording where it appears in play.

## Building 3D scenes

Use [game-3d](../skills/game-3d/SKILL.md) to choose a technique and test it in play. The [field guide](../skills/game-3d/references/field-guide.md) pairs references with experiments for world building, shaders, visibility, controls and delivery. The [Blender workflow](../skills/game-3d/references/blender.md) includes an optional static GLB export and reimport check. Copy the whole skill folder to keep both guides and the script together.

## Making sprites

Use [sprite-builder](../skills/sprite-builder/SKILL.md) to draw a missing sprite or pose and measure it against the game's own sprites with `node sprite.mjs`. Then run [sprite-art-director](../skills/sprite-art-director/SKILL.md) in a fresh context. It returns up to five ranked suggestions for the owner to accept or reject. [tools/compare.html](../tools/compare.html) shows two versions with a draggable divider and a pixel diff.

## Further reading

- [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/) for alternative controls, cues and pacing.
- [Game Dev Dictionary](https://hypercho.com/dictionary/games/input-buffering) for input buffering terminology.
- [Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/) for simulation timing.
- [Android Frame Pacing](https://developer.android.com/games/sdk/frame-pacing) for display and presentation timing.
- [Nielsen Norman Group on thinking aloud](https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/) for study design and limitations.
