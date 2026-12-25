# Decisions

Cover the twelve historical disciplines through independently written player tests. Keep external alternatives link-only so readers choose what to install and can verify provenance. Preserve the three existing skill names for compatibility.

Use TypeScript for the public timing API and ship generated JavaScript for Node. A separate Rust executable consumes line-oriented captures to avoid parsing large JSON arrays in JavaScript. Both use the same nearest-rank p95 definition. Verify equivalence before adopting changes.

Accept UTF-16 and marked UTF-8 in the JSON reader, because Windows PowerShell 5.1 redirects write UTF-16 and the parser rejected them. The native reader names the problem instead of converting, so it stays a plain line reader. Tie each capture to its build. A result with no recorded build is unknown, never a match.

Keep agent usage figures out of this toolkit. They described how sessions ran, not how games play, and could not show cost or savings. The advice drawn from them is in the [engineering toolkit's context guide](https://github.com/tchrlton/agentic-engineering-toolkit/blob/main/workflow/CONTEXT.md).

Call the engineering toolkit's research workflow at a pinned commit instead of copying it. Both toolkits then share one approval gate. Keep game areas and experiments here.
