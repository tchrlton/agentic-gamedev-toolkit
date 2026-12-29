// Runs each case in a fresh Claude Code session with this checkout's skills installed.
import { execFileSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual, parseArgs } from "node:util";

const { values } = parseArgs({ options: {
  model: { type: "string", default: "sonnet" }, trials: { type: "string", default: "1" },
  only: { type: "string", default: "" }, "no-skills": { type: "boolean", default: false },
  list: { type: "boolean", default: false }, timeout: { type: "string", default: "300" }
} });
const trials = Number(values.trials);
if (!Number.isSafeInteger(trials) || trials < 1) throw Error("--trials must be a positive integer");
// Node replaces out-of-range delays with a 1 ms timer.
const timeoutMs = Number(values.timeout) * 1000;
if (!(timeoutMs >= 1 && timeoutMs <= 2_147_483_647))
  throw Error("--timeout must be between 0.001 and 2147483.647 seconds");
const root = fileURLToPath(new URL("..", import.meta.url));
const selection = new RegExp(values.only);
const cases = JSON.parse(readFileSync(new URL("cases.json", import.meta.url), "utf8"))
  .filter(c => selection.test(c.id) && (c.expect || !values["no-skills"]));
if (cases.length === 0) throw Error("No matching cases");
if (values.list) {
  for (const c of cases) console.log(c.id);
  process.exit(0);
}

// npm on Windows installs a script that cannot be started directly, so use the program beside it.
function findClaude() {
  if (process.platform !== "win32") return "claude";
  let listed = "";
  try { listed = execFileSync("where.exe", ["claude"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch {}
  for (const found of listed.trim().split(/\r?\n/).filter(Boolean))
    for (const file of [found, join(dirname(found), "node_modules/@anthropic-ai/claude-code/bin/claude.exe")])
      if (/\.exe$/i.test(file) && existsSync(file)) return file;
  throw Error("Install Claude Code first");
}
const claude = findClaude();

// Keep an outer session's settings out, and use the Claude Code login rather than a metered API key.
const env = Object.fromEntries(Object.entries(process.env)
  .filter(([name]) => !/^(ANTHROPIC_|CLAUDECODE$|CLAUDE_(EFFORT|PID)$|CLAUDE_CODE_(?!OAUTH|GIT_BASH_PATH))/i.test(name)));
// Personal instructions and memory would otherwise change the score.
Object.assign(env, { CLAUDE_CODE_DISABLE_CLAUDE_MDS: "1", CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1" });

// Only the closing line counts, so an example earlier in the answer cannot be scored.
function lastJson(text) {
  const line = text.split("\n").filter(l => l.trim() && !l.trim().startsWith("```")).pop();
  const match = line?.match(/\{.*\}/);
  if (match) try { return JSON.parse(match[0]); } catch {}
}

function attempt(c) {
  const dir = mkdtempSync(join(tmpdir(), "game-eval-"));
  if (!values["no-skills"]) cpSync(join(root, "skills"), join(dir, ".claude/skills"), { recursive: true });
  for (const [name, text] of Object.entries(c.files ?? {})) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), c.utf16?.includes(name) ? Buffer.from("\ufeff" + text, "utf16le") : text);
  }
  return new Promise(done => {
    const child = spawn(claude, ["-p", "--model", values.model, "--output-format", "stream-json", "--verbose",
      "--setting-sources", "project", "--strict-mcp-config", "--no-session-persistence",
      "--allowedTools", "Skill,Read,Glob,Grep,Bash(node *)"], { cwd: dir, env, stdio: ["pipe", "pipe", "inherit"] });
    let skill = null, answer, buffer = "", interruptedForRouting = false, failure = "";
    const fail = reason => { failure ||= reason; };
    const stop = reason => { fail(reason); child.kill(); };
    const timer = setTimeout(() => stop(`no result after ${values.timeout} s`), timeoutMs);
    child.on("error", error => fail(error.message));
    // A child that exits early can close stdin before the prompt is delivered.
    child.stdin.on("error", error => fail(error.message));

    function observe(line) {
      if (!line.trim()) return;
      let event;
      try {
        event = JSON.parse(line);
      } catch {
        fail("unreadable output from Claude Code");
        return;
      }
      // Removing environment keys does not remove a key saved by a Console login.
      if (event.type === "system" && event.subtype === "init" && event.apiKeySource !== "none")
        stop(`would bill an API key (${event.apiKeySource}); log in with a subscription`);
      for (const part of event.type === "assistant" ? event.message.content : []) {
        if (part.type !== "tool_use" || part.name !== "Skill") continue;
        skill ??= part.input.skill;
        if (!c.expect && !interruptedForRouting) interruptedForRouting = child.kill();
      }
      if (event.type === "result") answer = event;
    }

    child.stdout.setEncoding("utf8").on("data", chunk => {
      const lines = (buffer + chunk).split("\n");
      buffer = lines.pop();
      for (const line of lines) observe(line);
    });
    child.on("close", code => {
      clearTimeout(timer);
      // An intentionally stopped process may leave a partial final event.
      if (!interruptedForRouting) observe(buffer);
      rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
      const got = c.expect && lastJson(answer?.result ?? "");
      if (answer?.is_error) fail(String(answer.result ?? answer.subtype));
      if (!interruptedForRouting && (code !== 0 || !answer)) fail(`Claude Code exited with ${code}`);
      const error = failure.split("\n")[0];
      done({ routed: skill === c.skill, ok: c.expect ? isDeepStrictEqual(got, c.expect) : skill === c.skill, skill, got, error });
    });
    child.stdin.end(c.prompt);
  });
}

const total = { ok: 0, routed: 0, runs: 0, errors: 0 };
for (const c of cases) for (let trial = 1; trial <= trials; trial++) {
  const r = await attempt(c);
  if (r.error) { console.log(`ERROR ${c.id} #${trial}: ${r.error}`); total.errors++; continue; }
  total.runs++; total.ok += r.ok; total.routed += r.routed;
  console.log(`${r.ok ? "pass" : "FAIL"} ${c.id} #${trial} skill=${r.skill}${r.got ? " " + JSON.stringify(r.got) : ""}`);
}
const routing = values["no-skills"] ? "" : ` ${total.routed}/${total.runs} matched the expected skill,`;
console.log(`${total.ok}/${total.runs} passed,${routing} ${total.errors} errors`);
process.exitCode = total.errors ? 2 : Number(total.ok !== total.runs);
