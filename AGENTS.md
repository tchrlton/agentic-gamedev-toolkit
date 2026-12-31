# Working on this toolkit

- For quick feedback on skill catalog or metadata edits, run `node --test catalog.test.mjs`.
- After editing `timing.mts` or `sprite.mts`, run `npm ci --ignore-scripts` if dependencies are missing, then `npm run build:types`. Review the generated `.mjs` diff alongside its source.
- Run the full suite with `node --test` after each change. It needs no install. After changing `native/timing.rs` or `timing.mts`, run `npm run build:native` and then `npm run check:native`. Run the live evals in `evals/` only when asked, because each trial starts a Claude Code session.
- Test what a caller or skill reader can observe: the summary `timing()` returns, the command's exit code and message, and links and names in the catalog. Don't assert on private state or on Node's object dump format.
- Prefer a rule to a fixed list. Write a property over generated inputs, as `timing.native.test.mjs` does, or a rule over the whole catalog, as `catalog.test.mjs` does. Keep tests dependency-free and print the seed on failure.
- Before relying on a new check, break the code once and confirm the check fails.
- Report pull requests under Ran, Observed and Not verified. For changes a player sees, attach the screenshots that [playthrough-qa](skills/playthrough-qa/SKILL.md) describes.

## Evaluating toolkit changes

These skills are optional for gameplay diagnostics and frame captures. Choose [design-principles](.agents/skills/design-principles/SKILL.md) for a tradeoff, [project-goals](.agents/skills/project-goals/SKILL.md) for an acceptance bar or [empirical-research](.agents/skills/empirical-research/SKILL.md) for an uncertain claim.

For recurring player reports, [turn the correction into a replayable example](docs/dodge.md#when-a-tester-corrects-the-decision) and cover the failure in the relevant test.
