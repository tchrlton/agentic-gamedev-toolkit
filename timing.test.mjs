import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { timing } from "./timing.mjs";

test("count late frames without merging separate bursts", () => {
  assert.deepEqual(timing([10,12,13,10,11],100), {budgetMs:10, misses:3, longest:2, p95Ms:13});
  assert.throws(() => timing([],60));
  assert.throws(() => timing([16],0));
});

test("the command reads captures saved by PowerShell and explains bad input in one line", () => {
  const dir = mkdtempSync(join(tmpdir(), "capture-"));
  const run = (name, bytes, fps = "100") => {
    const file = join(dir, name);
    if (bytes) writeFileSync(file, bytes);
    return spawnSync(process.execPath, ["timing.mjs", file, fps], { encoding: "utf8" });
  };
  try {
    const text = "[10,12,13,10,11]";
    const plain = run("plain.json", text);
    assert.equal(plain.status, 0);
    assert.match(plain.stdout, /misses: 3, longest: 2, p95Ms: 13/);
    const wide = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, "utf16le")]);
    assert.equal(run("wide.json", wide).stdout, plain.stdout);
    assert.equal(run("mark.json", "\ufeff" + text).stdout, plain.stdout);
    for (const bad of [run("missing.json"), run("empty.json", "[]"), run("text.json", "10\n12"), run("rate.json", text, "0")]) {
      assert.equal(bad.status, 2);
      assert.equal(bad.stdout, "");
      assert.equal(bad.stderr.trim().split("\n").length, 1);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
