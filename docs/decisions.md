# Decisions

Check each named action window against a fixed plan in the [dodge exercise](dodge.md). A pooled percentile loses frame order and a passing location can hide a missing one. Keep the visible response as a separate playtest because durations alone cannot establish it.

Keep engine and playtest assumptions in this toolkit so the general agent tooling stays portable.

Add game writing as a separate skill for player-facing text, narrative, and game documentation. Gameplay audits still diagnose whether the problem is wording, placement, timing, or design. The twelve historical mappings remain intact.

Cover the twelve historical disciplines through independently written player tests. Keep external alternatives link-only so readers choose what to install and can verify provenance. Preserve the three existing skill names for compatibility.

Use TypeScript for the public timing API and ship generated JavaScript for Node. A separate Rust executable consumes line-oriented captures to avoid parsing large JSON arrays in JavaScript. Both use the same nearest-rank p95 definition. Verify equivalence before adopting changes.

Accept UTF-16 and marked UTF-8 in the JSON reader, because Windows PowerShell 5.1 redirects write UTF-16 and the parser rejected them. The native reader names the problem instead of converting, so it stays a plain line reader. Tie each capture to its build. A result with no recorded build is unknown, never a match.

Keep agent usage figures out of this toolkit. They described how sessions ran, not how games play, and could not show cost or savings. The advice drawn from them is in the [engineering toolkit's context guide](https://github.com/tchrlton/agentic-engineering-toolkit/blob/main/workflow/CONTEXT.md).

Call the engineering toolkit's research workflow at a pinned commit instead of copying it. Both toolkits then share one approval gate. Keep game areas and experiments here.

Read the web.dev and Chrome for Developers blogs through their RSS feeds. Their blog pages load the article list with JavaScript, so a run without a browser got only the menu and could still mark the source checked.

Write property tests with `node:test` and a small seeded generator instead of fast-check. The quick start and the CI Node job run `node --test` on a fresh clone without installing packages. A failure prints its seed and a shrunk case. The TypeScript and Rust timing must agree on generated captures. `node --test` skips that check, with a reason, when the native binary is missing or older than its source. `npm run check:native` runs 500 cases and fails instead of skipping. See the [verification audit](verification-audit.md).

## Screenshot readiness lesson

- Revision `0bfae232519cbb70d92c16e0267f72c20c777ebb` with local documentation edits.
- Source evidence from Ward 13's `check.mjs` line 17 shows the 850 ms pause after the `Sound On` label and before `art/menu.jpg`.
- `node --test catalog.test.mjs` passed. The JavaScript extracted from the [lesson](../skills/transition-readiness/SKILL.md) also passed a stub Playwright page check. It captured after delayed readiness and reported `pending` without capturing on timeout.
- Browser and renderer behavior remain unverified. The documented state marker is a sample for toolkit readers.
- Next local check is `node --test catalog.test.mjs`.

Add sprite drawing as a builder skill and a separate reviewer skill. The reviewer runs in a fresh context so it judges the drawing rather than the drawing session, and it suggests changes instead of making them. The builder offers three backends behind one name, because projects differ in which art tools they have. `sprite.mjs` compares against the project's own sprites rather than fixed thresholds, since palettes and outline styles vary by game. It flags differences for review and does not pass or fail art.
