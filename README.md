# Agentic Game Development Toolkit

Original agent skills for playtesting, scene readability and input feel, plus a dependency-free frame timing analyzer.

[Skill catalog](resources/README.md) · [3D games and Blender](skills/game-3d/SKILL.md) · [Game writing](skills/game-writing/SKILL.md) · [Evals](evals/README.md) · [Engineering toolkit](https://github.com/tchrlton/agentic-engineering-toolkit)

Copy a skill folder into your project’s `.agents/skills` or `.claude/skills` and keep the MIT notice. Start with `playability-audit` when you can’t name the problem yet. The timing analyzer reads a JSON array of frame durations in milliseconds and needs Node 22+.

For expensive calculations, see [Wasm optimization](skills/wasm-optimization/SKILL.md).

## Quick start

```sh
git clone https://github.com/tchrlton/agentic-gamedev-toolkit.git
cd agentic-gamedev-toolkit
node timing.mjs sample.json 60
node --test
```

The sample prints:

```text
Frame budget  16.67 ms (60 FPS)
Missed        3 frames
Longest burst 2 in a row
p95           22 ms
```

Three of the six frames are over the 60 FPS budget, two of them back to back. The 95th percentile is 22 ms.

[Would you ship this dodge?](docs/dodge.md) Run a two-location exercise where matching percentiles hide a longer hitch. Try the failing capture, then reuse the route check with your own frame times.

For general coding workflows and agent evaluations, see the [Agentic Engineering Toolkit](https://github.com/tchrlton/agentic-engineering-toolkit).

Captures saved with a Windows PowerShell redirect (UTF-16) work too. Unusable input prints one line and exits with code 2.

## Draw and review sprites

[sprite-builder](skills/sprite-builder/SKILL.md) draws a sprite with Aseprite, a Blender reference render or a text grid. It then measures the result against three to five of the game's existing sprites:

```sh
node sprite.mjs new.png --ref path/to/reference-frames
```

The script reads PNGs with Node built-ins only. It reports body size, rows below the feet, colour count, part-transparent and isolated pixels, and how much of the outline uses the darkest colour, then lists each measure outside the references' range. A separate [sprite-art-director](skills/sprite-art-director/SKILL.md) review returns up to five suggestions, and the owner chooses which to apply. Open [tools/compare.html](tools/compare.html) to drag a divider between the old and new versions or show changed pixels.

## Keep evidence tied to its build

A capture, screenshot or playtest note is only comparable while you know which build produced it. Save these next to each result:

- the commit, and whether files were uncommitted when the run started and ended
- the command, scene, seed or save, and quality settings
- the device, renderer, resolution and frame cap

If that is missing, call the result unknown and capture again. Run timing captures one at a time, because another GPU job changes the numbers. The [Agentic Engineering Toolkit](https://github.com/tchrlton/agentic-engineering-toolkit/blob/main/tools/README.md) has a helper that checks whether an earlier run still matches your files.

## Analyze a long capture

The existing JSON command needs only Node 22+. For a large capture, export one positive frame duration in milliseconds per line, with no header or blank lines. From a trusted checkout with Rust 1.85+ and a working host linker, run the following. Windows GNU works without MSVC.

```sh
npm run build:native
node timing.mjs --native sample.txt 60
npm run check:native
```

Rust reads the file line by line and keeps one numeric buffer for exact percentile selection. Memory still grows with frame count. The binary stays in .build and must be rebuilt after source changes.

## Development

Edit timing.mts and run `npm ci --ignore-scripts` followed by `npm run check`, which rebuilds timing.mjs and runs the portable tests. Commit the generated timing.mjs so users can run it without a compiler.
