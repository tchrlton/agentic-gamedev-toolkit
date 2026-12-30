# Would you ship this dodge?

A tester can read the dodge cue in the courtyard. On the bridge it feels late. Both reports show a 22 ms p95 and two missed frames. Is that enough to close the issue?

**First decision** · The courtyard passed. The bridge has the same summary. Close it.

**Revised decision** · Hold the bridge change. Two late frames land back to back there. Capture the cue and response in both places before claiming the player can see the difference.

## Reproduce the difference

Run the two commands separately from the checkout with Node 22+. The frame times are synthetic.

```sh
node timing.mjs --route examples/dodge/plan.json examples/dodge/clustered.json
node timing.mjs --route examples/dodge/plan.json examples/dodge/spaced.json
```

The [plan](../examples/dodge/plan.json) fixes a 50 FPS target, so a frame misses when it takes **more than 20 ms**. In each 20-frame window allow at most two misses and no two in a row. These limits are proposals for the exercise. Pick yours before inspecting a real capture.

| Bridge sample | Late frames, counting from 1 | p95 | Misses | Longest run | Command exit |
|---|---|---|---|---|---|
| [Clustered](../examples/dodge/clustered.json) | 5 and 6 | 22 ms | 2 | 2 frames | 1 |
| [Spaced](../examples/dodge/spaced.json) | 5 and 15 | 22 ms | 2 | 1 frame | 0 |

The courtyard passes both times. In the second bridge sample we moved the 24 ms frame away from the 22 ms frame. Sorting for p95 erases that change in order. A burst of two means two intervals over budget. It does **not** measure how long input was blocked.

What if the recorder stopped after the courtyard? Try the same plan with only the passing courtyard window.

```sh
node timing.mjs --route examples/dodge/plan.json examples/dodge/courtyard-only.json
```

The courtyard passes. The bridge reports `expected 20 frames, got 0` and the command exits 1. Every planned window needs the exact sample count. A duplicate courtyard cannot fill in for the bridge. Invalid plans, duplicate or unexpected windows and malformed captures exit 2.

## Make the decision in your game

1. **Protect the action.** Preserve the dodge window and its visible cue. Try reducing a decorative effect first. An upload or simulation spike could also explain the hitch.
2. **Set the player test.** For this exercise, a single press on the cue must produce exactly one dodge. On both routes a viewer must be able to see the cue before the press and the first dodge pose within two displayed frames after it. Record input and video together. Reject a missing cue even if timing passes.
3. **Try to disprove the fix.** Start each window at the same scripted attack tick. Replay the same save, camera, attack and input on one device. Record [build and capture details](../README.md#keep-evidence-tied-to-its-build). Compare original, changed, changed, original. Keep cold runs separate. A result that reverses between pairs needs more evidence.

Copy the plan and give each action window a unique name. Export one array of `{"id":"bridge","frames":[...]}` rows per run, with positive durations in milliseconds in presentation order. Run `node timing.mjs --route plan.json captures.json`. The command checks completeness and pacing only. Keep input, pose and visibility observations alongside it. You can copy the generated `timing.mjs` and the MIT license into another project. No agent or engine is required.

## When a tester corrects the decision

Save the smallest failing action window and one that still works. Remove identifying data. Pin the distinction in a test like `node --test timing.test.mjs`. If the remaining judgment concerns cue visibility, add the observation to the [frame timing skill](../skills/frame-timing/SKILL.md) or the [scene review](../skills/scene-readability/SKILL.md). Try that advice on a different route before generalizing it. One successful location cannot establish a game-wide standard.

[Lauren Tan’s three skills](https://x.com/poteto/status/2137630422595231887) and [verification diagrams](https://x.com/poteto/status/2137749795133354178) inspired the questions and the order of runs. [Vox](https://x.com/Voxyz_ai/status/2137843243492532241) suggested testing a rule against a known mistake. The route, thresholds and implementation here are original. We reproduced a difference in frame order. Whether a player notices it remains open.
