# Gameplay skill evals

The fixtures in [cases.json](cases.json) are synthetic. Routing cases check the first recorded Claude Code `Skill` invocation. Behavior cases compare the answer's JSON with the expected result and report routing separately.

Use Node.js 22 or later and a Claude Code subscription login. Each trial starts a fresh Claude Code process in a temporary fixture directory and installs the skills from this checkout. Run only trusted fixtures with your normal Claude Code permissions.

```sh
node evals/run.mjs --list
node evals/run.mjs --model haiku --trials 4 --only 'route-(feedback|motion|release)'
node evals/run.mjs --model haiku --trials 4 --only unknown-build
node evals/run.mjs --model haiku --trials 4 --only unknown-build --no-skills
```

Use `--only` to select case IDs by regular expression. The no-skills run includes behavior cases only. Change one variable at a time and use the same fixture versions, model and trial counts for each variant. For a description comparison, copy this eval directory to a separate baseline worktree and run the same command there.

The runner stops a trial that would bill an API key, and one that produces no result within `--timeout` seconds (default 300, range 0.001 to 2147483.647).

Record failed checks and runner errors separately. The runner exits with 1 for completed trials that failed a check and 2 for runner errors, which can include provider usage limits. Preserve the attempted count and label the provider when comparing results.
