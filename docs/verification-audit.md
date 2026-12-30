# Verification audit

This audit applies Ben Holmes's article ["It's time to fix your agent's verification loop"](https://x.com/BHolmesDev/status/2138010573598032078) (December 29, 2026) to this toolkit. It follows the engineering toolkit's [test-garden](https://github.com/tchrlton/agentic-engineering-toolkit/blob/main/skills/test-garden/SKILL.md) skill and its [verification guide](https://github.com/tchrlton/agentic-engineering-toolkit/blob/main/workflow/VERIFICATION.md). Both arrive in that repository's PR #34, which is still open, so the links resolve once it merges. This audit doesn't copy either document.

The audit was run on December 30, 2026, from `origin/main` at `d33c581` on Windows 11 with Node 26.14.0 and rustc 1.100.1. CPU load was 2–6% during timing. Each command ran twice.

## Before and after

| Measure | Before (`d33c581`) | After (this branch) |
|---|---|---|
| Tests (`node --test`) | 3 in 2 files | 5 in 3 files |
| `npm test`, native binary built | 772 / 773 ms | 823 ms warm, 2003 ms on the first run after a rebuild |
| `npm test`, no native binary | same as above | 668 / 712 ms, with the native property skipped and a reason given |
| `npm run check:native` | 1673 / 733 ms (6 fixed and 5 malformed captures) | 4851 / 5247 ms (adds 500 generated captures) |
| `npm run build:native` | 1460 / 1090 ms | unchanged |
| `npm run build:types` | 2388 / 2220 ms | unchanged |

CI already runs `npm run check:native` on Ubuntu, Windows and macOS, so the generated captures run there without a workflow change. The Node matrix job has no native binary, so it skips them.

## What the new checks found

- **TypeScript and Rust timing.** The differential property found no mismatch. 2,000 random-seed cases agreed, 5,000 cases with `TIMING_SEED=20261230` agreed, and so did several 500-case `check:native` runs. The generator covers values at the budget and the doubles on either side of it, the p95 rank lengths 19, 20, 21, 39, 40 and 41, subnormal and 1e308 durations, fractional and extreme frame rates, CRLF lines, and rejected frames (0, -0, -1, NaN, Infinity). It caught three Rust mutants and shrank each one to a short capture: `>=` instead of `>` at the budget, a p95 rank off by one, and a wrong rank formula.
- **Catalog.** No current violation. Four deliberate breaks each failed: a renamed link, a skill whose name differs from its folder, an eval routed to a missing skill, and a broken README link.
- **Sprite decoder (PR #17, not on main).** I ran a PNG round-trip property and a placement-invariance property against `sprite.mjs` from `feat/sprite-builder` in a scratch folder. They passed 2,000 cases across every supported colour type, bit depth, filter and split IDAT, and two decoder mutants failed them. Targeted probes then found three gaps for that pull request:
  1. A `tRNS` colour key on an RGB or greyscale PNG is ignored, so a keyed background counts as solid. A 3×1 sprite with one dark pixel measures `bodyWidth` 3 instead of 1.
  2. When IDAT holds fewer bytes than the image needs, the decoder fills the rest with transparent pixels and throws no error.
  3. An invalid filter byte, such as 7, is accepted and decoded as filter 0.

## Ledger

| # | Idea | Verdict | Evidence | Action or reason to skip |
|---|---|---|---|---|
| I1 | Verification is the review bottleneck | Applies | Open PR #16 adds a template with a Verification section | This PR reports Ran, Observed and Not verified, and `AGENTS.md` asks for that. After #16 merges, rename its headings to match. |
| I2 | Agents copy the test patterns they find | Applies | The repo had no agent instructions | Added `AGENTS.md` with the house testing style and files to copy. |
| I3 | Tests coupled to the implementation | Partly | The catalog check counted skill folders against an allow-list, so every new skill had to edit it. `timing.test.mjs` uses a regex on Node's object dump format | Rewrote the catalog check to read the twelve disciplines from the resource table. PR #13 replaces the object dump and its regex, so this PR leaves that test alone. |
| I4 | Mocks unlike production | Not applicable | Tests use real files, real child processes and the real binary | None needed. |
| I5 | Surfaces nobody agreed to test | Applies | In scope: the timing API and command, agreement with the native reader, catalog integrity, and eval routing targets | Live evals stay opt-in (`node evals/run.mjs`). The research workflow is tested in the engineering toolkit. Nothing was deleted. |
| I6 | Measure before and after | Applies | See the table above | Done. |
| I7 | Keep the `/tdd` audit as a skill | Applies | The engineering toolkit's `test-garden` | Reused by link, not copied. The new `playthrough-qa` covers game QA, which `test-garden` doesn't. |
| I8 | Move from Jest to Vitest | Not applicable | `node:test` takes about 0.2 s inside a 0.8 s wall time | None needed. |
| I9 | Lint caching | Partly | There is no linter. `tsc` compiles one file in 2.2 s, and only when `timing.mts` is edited | Skip, since an incremental build would save little. |
| I10 | Shard CI | Partly | The 6 + 3 job matrix already runs in parallel, and the suite takes under 1 s | No sharding. The check job gains about 5 s for 500 cases. |
| I11 | Rust linters | Not applicable | No linter is configured | Adding a linter would be a new decision for the owner. |
| I12 | Modern TypeScript for type checks | Partly | TypeScript 5.9.3 checks one file | Defer TS 7 native until the toolkit has more TypeScript. |
| I13 | QA agent environment | Applies, as guidance | The toolkit ships no game | `playthrough-qa` specifies a fixed seed, a disposable profile, stubbed services, no real accounts, and input sent through the game's own input path. |
| I14 | Pre-merge screenshots on the pull request | Applies | No skill asked for them | `playthrough-qa` takes a screenshot at each checkpoint, compares base and change, and attaches the images to the pull request. |
| I15 | Post-merge check with a revert path | Partly | There is no staging environment | `playthrough-qa` reruns the route after merge and opens a revert pull request for the owner to merge. |
| I16 | Declarative QA flow spec | Partly | The skill describes a route as inputs plus named checkpoints | Defer a machine-readable route format until a game repo uses the skill. |
| I17 | Property testing and fuzzing | Applies | `timing.native.test.mjs` | Done, with a seeded generator and shrinking and no dependencies (see [decisions](decisions.md)). |
| I18 | Round-trip and invariant properties | Applies | `catalog.test.mjs` rules, plus the sprite round-trip for PR #17 | Catalog done. The sprite property belongs in PR #17 together with fixes for the three gaps. |
| I19 | Model checking for races | Not applicable | Nothing here runs concurrently | Skip. |
| I20 | The model drifts from the code | Not applicable | There is no model. The differential property guards the closest risk, the two timing implementations drifting apart | None needed. |
| I21 | Checkers only guard the rules you write | Applies | Test names state each rule in plain English, and the decision records it | Done. |
| I22 | Verified languages | Not applicable | — | Watch list only. |
| I23 | Start with the easy wins | Applies | This work ran in the order differential property, invariants, garden, QA skill | Done. |

## Deferred

- **PR #17.** Add the sprite properties and fix the three gaps. The test and probe are saved next to the rollout plan as `sprite.property.test.mjs` and `probe.mjs`. From a `feat/sprite-builder` checkout, run `node --test sprite.property.test.mjs`. That PR and this one both edit the first catalog test. Keep this branch's version, because the table-based check makes #17's allow-list unnecessary.
- **New skill routing.** `node evals/run.mjs --model haiku --trials 4 --only route-playthrough`. It hasn't run yet, because live evals use shared Claude slots.
- **First real use.** Run `playthrough-qa` on a game repo that already has scripted screenshots, such as Lureglow's `play:wren` or Ward 13's `check.mjs`, and revise the skill from that run.
- **README.** "Browse the 12 gameplay skills" now leaves out `playthrough-qa`. Update the count after the open README pull requests (#13–#16) merge.
