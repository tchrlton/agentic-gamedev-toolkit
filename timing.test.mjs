import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkRoute, readCapture, timing } from "./timing.mjs";

test("check the full route even when one location meets the budget", () => {
  const plan = { fps:100, frames:4, maxMisses:2, maxBurst:1, windows:["one","two"] };
  const one = { id:"one", frames:[11,10,11,10] };
  const two = { id:"two", frames:[11,11,10,10] };
  const passes = captures => checkRoute(plan, captures).map(row => row.pass);
  assert.deepEqual(passes([two,one]), [true,false]);
  assert.deepEqual(passes([]), [false,false]);
  assert.deepEqual(passes([one]), [true,false]);
  for (const frames of [[], [10], [10,10,10,10,10]])
    assert.deepEqual(passes([one,{id:"two", frames}]), [true,false]);
  assert.equal(checkRoute({...plan, maxMisses:1}, [one])[0].pass, false);
  const reasons = (limits, captures) => checkRoute({...plan, ...limits}, captures).map(row => row.reason);
  assert.deepEqual(reasons({}, [one,two]), [undefined, "2 missed in a row, limit 1"]);
  assert.deepEqual(reasons({maxMisses:1}, [one,two]), ["2 missed frames, limit 1", "2 missed frames, limit 1; 2 missed in a row, limit 1"]);
  assert.throws(() => passes([one,one]), /duplicate/);
  assert.throws(() => passes([{id:"unknown",frames:[]}]), /Unexpected/);
  assert.throws(() => passes([{id:"one",frames:[1,0,1,1]}]), /positive/);
  for (const change of [{windows:[]}, {windows:["one","one"]}, {frames:0}, {maxBurst:-1}, {fps:0}])
    assert.throws(() => checkRoute({...plan, ...change}, []), /Expected/);
});

test("the dodge exercise rejects a bridge with clustered misses or no capture", () => {
  const run = name => spawnSync(process.execPath, ["timing.mjs", "--route",
    "examples/dodge/plan.json", "examples/dodge/" + name + ".json"], { encoding:"utf8" });
  for (const [name, status] of [["clustered",1], ["spaced",0]]) {
    const result = run(name);
    assert.equal(result.status, status);
    const rows = result.stdout.trim().split("\n").map(line => JSON.parse(line));
    assert.deepEqual(rows.map(r => [r.id, r.pass, r.p95Ms, r.misses, r.longest]),
      [["courtyard",true,22,2,1], ["bridge",status === 0,22,2,status + 1]]);
  }
  const partial = run("courtyard-only");
  assert.equal(partial.status, 1);
  const [courtyard, bridge] = partial.stdout.trim().split("\n").map(line => JSON.parse(line));
  assert.equal(courtyard.pass, true);
  assert.deepEqual(bridge, {id:"bridge", pass:false, reason:"expected 20 frames, got 0"});
  assert.equal(run("plan").status, 2);
});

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
    assert.match(good.stdout, /p95 +13 ms/);
    // The parser quotes this input, line break included, so the message starts out as two lines.
    const bad = run(save("text.json", "[10,\nx]"));
    assert.equal(bad.status, 2);
    assert.equal(bad.stdout, "");
    assert.equal(bad.stderr.trim().split("\n").length, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("both commands name a missing file in plain words and print help on request", () => {
  const run = (...args) => spawnSync(process.execPath, args, { encoding:"utf8" });
  const missing = join(tmpdir(), "no-such-capture");
  for (const args of [["timing.mjs", missing, "60"], ["timing.mjs", "--route", missing, missing], ["sprite.mjs", missing], ["sprite.mjs", missing, "--ref", missing]]) {
    const { status, stdout, stderr } = run(...args);
    assert.deepEqual([status, stdout, stderr.trim()], [2, "", "No such file: " + missing], args.join(" "));
  }
  for (const command of ["timing.mjs", "sprite.mjs"]) {
    const folder = run(command, ".", ...(command === "timing.mjs" ? ["60"] : []));
    assert.equal(folder.status, 2);
    assert.match(folder.stderr, /not a folder/);
    for (const flag of ["--help", "-h"]) {
      const { status, stdout, stderr } = run(command, flag);
      assert.deepEqual([status, stderr], [0, ""]);
      assert.match(stdout, new RegExp("^Usage: node " + command));
    }
  }
});
