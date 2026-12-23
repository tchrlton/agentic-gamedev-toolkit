# Agentic Game Development Toolkit

Original skills for evaluating gameplay changes. No third-party bundles or engine dependencies.

- [Input feel](skills/input-feel/SKILL.md) traces latency through simulation and display.
- [Scene readability](skills/scene-readability/SKILL.md) checks whether players can interpret a scene.
- [Frame timing](skills/frame-timing/SKILL.md) compares a repeatable route against a frame budget.

Copy a selected folder under .agents/skills or .claude/skills in a project, keeping the MIT notice. Run node timing.mjs sample.json 60 to analyze a JSON array of frame durations in milliseconds with Node 22+. Run node --test to check it. The sample is synthetic. See [measurement notes](docs/measurements.md) for earlier observations.

## Quick start

```sh
git clone https://github.com/tchrlton/agentic-gamedev-toolkit.git
cd agentic-gamedev-toolkit
node timing.mjs sample.json 60
node --test
```

The sample has three missed frames at 60 FPS, with two consecutive misses in the longest burst. The 95th percentile is 22 ms.

For general coding workflows and agent evaluations, see the [Agentic Engineering Toolkit](https://github.com/tchrlton/agentic-engineering-toolkit).

## Decision

Keep engine and playtest assumptions here so general agent tooling stays portable.
