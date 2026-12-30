import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readCapture, timing } from "./timing.mjs";

test("equal miss counts and p95 can conceal a longer hitch", () => {
  const spaced = timing([11, 9, 11, 9], 100);
  const together = timing([11, 11, 9, 9], 100);
  assert.equal(spaced.longest, 1);
  assert.equal(together.longest, 2);
  assert.equal(spaced.misses, together.misses);
  assert.equal(spaced.p95Ms, together.p95Ms);
});

test("count late frames without merging separate bursts", () => {
  assert.deepEqual(timing([10,12,13,10,11],100), {budgetMs:10, misses:3, longest:2, p95Ms:13});
  // A sort that compares text would put 9 after 11.
  assert.equal(timing([8,9,10,11],100).p95Ms, 11);
  assert.throws(() => timing([],60));
  assert.throws(() => timing([16],0));
});

test("captures saved by PowerShell read the same, and the command explains bad input in one line", () => {
  const dir = mkdtempSync(join(tmpdir(), "capture-"));
  const save = (name, bytes) => {
    const file = join(dir, name);
    writeFileSync(file, bytes);
    return file;
  };
  // Starting Node dominates this test, so only the two command paths get a process.
  const run = file => spawnSync(process.execPath, ["timing.mjs", file, "100"], { encoding: "utf8" });
  try {
    const text = "[10,12,13,10,11]";
    const wide = save("wide.json", Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, "utf16le")]));
    for (const file of [wide, save("plain.json", text), save("mark.json", "\ufeff" + text)])
      assert.deepEqual(readCapture(file), [10,12,13,10,11]);
    assert.throws(() => readCapture(join(dir, "missing.json")));
    assert.throws(() => timing(readCapture(save("empty.json", "[]")), 100));

    const good = run(wide);
    assert.equal(good.status, 0);
    assert.match(good.stdout, /misses: 3, longest: 2, p95Ms: 13/);
    // The parser quotes this input, line break included, so the message starts out as two lines.
    const bad = run(save("text.json", "[10,\nx]"));
    assert.equal(bad.status, 2);
    assert.equal(bad.stdout, "");
    assert.equal(bad.stderr.trim().split("\n").length, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
