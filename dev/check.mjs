import { timing, nativeTiming } from "../timing.mjs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "capture-"));
const file = join(dir,"frames.txt");
try {
  for (const n of [1, 19, 20, 21, 100, 200000]) {
    const frames = Array.from({length:n}, (_,i) => (i * 67 % 53 + 1) / 2);
    writeFileSync(file, frames.join("\r\n"));
    assert.deepEqual(nativeTiming(file,100), timing(frames,100));
  }
  for (const bad of ["","10\nNaN","1\n-2","0","5\n\n3"]) {
    writeFileSync(file,bad);
    assert.throws(() => nativeTiming(file,60));
  }
  console.log("6 captures matched and 5 malformed captures were rejected");
} finally {
  rmSync(dir,{recursive:true,force:true});
}
// Generated captures, with a skip treated as a failure. TIMING_SEED repeats a reported failure.
execFileSync(process.execPath, ["--test", "timing.native.test.mjs"], {
  stdio:"inherit", env:{...process.env, REQUIRE_NATIVE:"1", TIMING_RUNS:process.env.TIMING_RUNS || "500"}
});
