// Differential property: the Rust reader and the TypeScript API must summarize every capture the same way.
// `node --test` skips this when the native binary is missing or older than native/timing.rs.
// `npm run check:native` runs it with REQUIRE_NATIVE=1 and more cases, so a skip there is a failure.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { nativeTiming, timing } from "./timing.mjs";

const bin = join(".build", process.platform === "win32" ? "timing.exe" : "timing");
const stale = existsSync(bin) && statSync(bin).mtimeMs < statSync("native/timing.rs").mtimeMs;
const missing = !existsSync(bin) ? "native binary not built; run npm run build:native"
  : stale ? "native binary is older than native/timing.rs; run npm run build:native" : "";
if (missing && process.env.REQUIRE_NATIVE) throw Error(missing);

const runs = Number(process.env.TIMING_RUNS) || 20;
const seed = Number(process.env.TIMING_SEED) || Date.now() % 2 ** 31;

// Small seeded generator, so a failure names a seed that reproduces it without extra dependencies.
function rng(s) {
  return () => (s = (s + 0x6d2b79f5) | 0, s = Math.imul(s ^ (s >>> 15), s | 1),
    s ^= s + Math.imul(s ^ (s >>> 7), s | 61), ((s ^ (s >>> 14)) >>> 0) / 2 ** 32);
}
const step = (x, d) => { // the adjacent double, to probe the budget boundary
  const f = new Float64Array([x]), i = new BigInt64Array(f.buffer);
  i[0] += BigInt(d);
  return f[0];
};

function capture(next) {
  const pick = list => list[Math.floor(next() * list.length)];
  const fps = pick([60, 30, 144, 100, 59.94, 1, 1000, 0.5, 1e-7, 1e21, 7 + next() * 233]);
  const budget = 1000 / fps;
  const frame = () => pick([
    () => budget, () => step(budget, 1), () => step(budget, -1), () => budget * (0.5 + next()),
    () => Math.ceil(next() * 40), () => next() * 50 + Number.MIN_VALUE, () => 5e-324, () => 1e308,
    () => Number((next() * 100).toPrecision(1 + Math.floor(next() * 17))),
  ])();
  const length = pick([1, 2, 19, 20, 21, 39, 40, 41, 1 + Math.floor(next() * 300)]);
  const frames = Array.from({ length }, frame);
  const bad = next() < 0.1;
  if (bad) frames[Math.floor(next() * length)] = pick([0, -1, -0, NaN, Infinity]);
  return { frames, fps, newline: pick(["\n", "\r\n"]) };
}

const outcome = f => { try { return f(); } catch { return "rejected"; } };

test("the native reader and timing() agree on generated captures", { skip: missing || false }, () => {
  const dir = mkdtempSync(join(tmpdir(), "differential-"));
  const file = join(dir, "frames.txt");
  const compare = ({ frames, fps, newline }) => {
    writeFileSync(file, frames.join(newline));
    return [outcome(() => nativeTiming(file, fps)), outcome(() => timing(frames, fps))];
  };
  try {
    const next = rng(seed);
    for (let run = 0; run < runs; run++) {
      let c = capture(next);
      let [native, ts] = compare(c);
      if (JSON.stringify(native) === JSON.stringify(ts)) continue;
      // Shrink: drop frames while the two still disagree.
      for (let size = c.frames.length >> 1; size >= 1; size >>= 1)
        for (let at = 0; at + size <= c.frames.length;) {
          const smaller = { ...c, frames: c.frames.toSpliced(at, size) };
          const pair = smaller.frames.length && compare(smaller);
          if (pair && JSON.stringify(pair[0]) !== JSON.stringify(pair[1])) [c, native, ts] = [smaller, ...pair];
          else at += size;
        }
      assert.fail(`seed ${seed} run ${run}: fps ${c.fps}, frames ${JSON.stringify(c.frames.map(String))}\n` +
        `native ${JSON.stringify(native)}\ntiming ${JSON.stringify(ts)}\nrepeat with TIMING_SEED=${seed}`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
