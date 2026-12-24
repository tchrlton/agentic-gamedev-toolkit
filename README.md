# Agentic Game Development Toolkit

Original skills for evaluating gameplay changes. No third-party bundles or engine dependencies.

[Browse all 12 skills and external alternatives](resources/README.md). Start with playability-audit when the problem is unclear. For a focused review, choose the skill that matches the symptom.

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

## Analyze a long capture

The existing JSON command needs only Node 22+. For a large capture, export one positive frame duration in milliseconds per line, with no header or blank lines. From a trusted checkout with Rust 1.85+ and a working host linker, run the following. Windows GNU works without MSVC.

```sh
npm run build:native
node timing.mjs --native sample.txt 60
npm run check:native
```

Rust reads the file line by line and keeps one numeric buffer for exact percentile selection. Memory still grows with frame count. The binary stays in .build and must be rebuilt after source changes.

## Development

Edit timing.mts and run `npm ci --ignore-scripts` followed by `npm run build:types`. Commit the generated timing.mjs so users can run it without a compiler. Run `node --test` for the portable checks.
