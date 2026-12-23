import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function timing(frames, fps) {
  if (!Array.isArray(frames) || !frames.length || ![fps, ...frames].every(n => Number.isFinite(n) && n > 0))
    throw Error("Supply positive frame durations and a positive frame rate");
  const budgetMs = 1000 / fps;
  let misses = 0, burst = 0, longest = 0;
  for (const ms of frames) {
    if (ms > budgetMs) { misses++; burst++; } else burst = 0;
    longest = Math.max(longest, burst);
  }
  const sorted = [...frames].sort((a,b) => a-b);
  return { budgetMs, misses, longest, p95Ms: sorted[Math.ceil(frames.length * .95) - 1] };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(timing(JSON.parse(readFileSync(process.argv[2], "utf8")), Number(process.argv[3])));
