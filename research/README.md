# Research backlog

This repository uses the engineering toolkit's [research process](https://github.com/tchrlton/agentic-engineering-toolkit/blob/main/research/pilot.md). Proposals become issues here, trusted checks run, and nothing is built until the maintainer approves it.

- [sources.md](sources.md) is the watchlist for discovery runs.
- [pilot.json](pilot.json) lists the areas and stages used for labels.
- Run the scripts from an engineering toolkit checkout beside this one, with this repository as the current folder. For example, `node ../agentic-engineering-toolkit/research/intake.mjs backlog`. Adjust the path to match your folder name.
- Experiments go in `research/experiments/<technique-key>.mjs`. The [workflow](../.github/workflows/research.yml) runs them against the current baseline.
- When updating the workflow, change both commit IDs in it together.

A synthetic check can test a rule such as frame analysis. Claims about how a game feels need a playtest, so leave those documented until one is done.
