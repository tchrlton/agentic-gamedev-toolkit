# Decisions

Cover the twelve historical disciplines through independently written player tests. Keep external alternatives link-only so readers choose what to install and can verify provenance. Preserve the three existing skill names for compatibility.

Use TypeScript for the public timing API and ship generated JavaScript for Node. A separate Rust executable consumes line-oriented captures to avoid parsing large JSON arrays in JavaScript. Both use the same nearest-rank p95 definition. Verify equivalence before adopting changes.
