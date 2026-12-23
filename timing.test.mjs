import test from "node:test";
import assert from "node:assert/strict";
import { timing } from "./timing.mjs";

test("count late frames without merging separate bursts", () => {
  assert.deepEqual(timing([10,12,13,10,11],100), {budgetMs:10, misses:3, longest:2, p95Ms:13});
  assert.throws(() => timing([],60));
  assert.throws(() => timing([16],0));
});
