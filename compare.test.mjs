import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";
import { crc32, deflateSync } from "node:zlib";
import { decodePng } from "./sprite.mjs";

// Opens tools/compare.html in an installed Chrome or Edge and reads its screenshots, so it needs no packages.
// It runs at a 150% display scale, where careless sizes make art pixels uneven.
// Without a browser the tests skip with a reason. COMPARE_BROWSER names one, and REQUIRE_BROWSER=1 makes a skip a failure.
const browsers = {
  win32: ["ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA"].flatMap(root => process.env[root]
    ? ["Google/Chrome/Application/chrome.exe", "Microsoft/Edge/Application/msedge.exe"].map(path => join(process.env[root], path)) : []),
  darwin: ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"],
  linux: ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/microsoft-edge"],
};
const browser = process.env.COMPARE_BROWSER || (browsers[process.platform] ?? []).find(existsSync);
const skip = browser || process.env.REQUIRE_BROWSER ? false : "no Chrome or Edge found; set COMPARE_BROWSER";
const seed = Number(process.env.COMPARE_SEED) || Math.floor(Math.random() * 1e9);

let dir, child, socket, nextId = 0;
const waiting = new Map();
function send(method, params = {}, sessionId) {
  const id = ++nextId;
  socket.send(JSON.stringify({ id, method, params, sessionId }));
  return new Promise((resolve, reject) => waiting.set(id, { resolve, reject }));
}
before(async () => {
  if (skip) return;
  assert.ok(browser, "REQUIRE_BROWSER is set and no Chrome or Edge was found");
  dir = mkdtempSync(join(tmpdir(), "compare-"));
  const flags = ["--headless=new", "--remote-debugging-port=0", "--no-first-run", "--hide-scrollbars", "--force-device-scale-factor=1.5", `--user-data-dir=${join(dir, "profile")}`];
  if (process.env.CI && process.platform === "linux") flags.push("--no-sandbox");
  child = spawn(browser, [...flags, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const url = await new Promise((resolve, reject) => {
    let log = "";
    child.stderr.on("data", data => { log += data; const found = /listening on (ws:\S+)/.exec(log); if (found) resolve(found[1]); });
    child.on("error", reject);
    child.on("exit", code => reject(Error(`The browser exited with ${code}\n${log}`)));
  });
  socket = new WebSocket(url);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    if (!waiting.has(id)) return;
    const { resolve, reject } = waiting.get(id);
    waiting.delete(id);
    if (error) reject(Error(error.message)); else resolve(result);
  };
});
after(async () => {
  if (!child) return;
  const gone = child.pid && new Promise(resolve => child.on("exit", resolve));
  if (socket) send("Browser.close").catch(() => {}); else child.kill();
  await gone;
  rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

// One tab at a fixed size. evaluate() runs an expression in the page and returns its value.
async function open(query = "", { width = 900, height = 700 } = {}) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 0, mobile: false });
  const evaluate = async expression => {
    const { result, exceptionDetails } = await call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const until = async expression => {
    for (let i = 0; i < 200; i++) { if (await evaluate(expression).catch(() => false)) return; await new Promise(r => setTimeout(r, 25)); }
    throw Error(`Still waiting for ${expression}`);
  };
  await call("Page.navigate", { url: pathToFileURL("tools/compare.html").href + query });
  await until("location.protocol === 'file:' && document.readyState === 'complete'");
  const box = () => evaluate("(r => ({ x: r.x, y: r.y, width: r.width, height: r.height }))(document.querySelector('.stage').getBoundingClientRect())");
  return {
    evaluate, until, box,
    shot: async () => decodePng(Buffer.from((await call("Page.captureScreenshot", { format: "png" })).data, "base64")),
    mouse: (type, x, y) => call("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 }),
    touch: (type, x, y) => call("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] }),
    key: (type, key, code = key) => call("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: { " ": 32, Enter: 13, Home: 36, End: 35 }[key] ?? 0, text: type === "keyDown" && key === " " ? " " : undefined }),
    close: () => send("Target.closeTarget", { targetId }),
  };
}

// Sprites are arrays of rows holding [r, g, b] or null for a transparent pixel.
function random(start) {
  let state = start >>> 0;
  return n => { state = (state * 1664525 + 1013904223) >>> 0; return Math.floor(state / 2 ** 32 * n); };
}
const sprite = (pick, width, height) => Array.from({ length: height }, () => Array.from({ length: width }, () => pick(2) ? null : [60 + pick(190), 60 + pick(190), 60 + pick(190)]));
function png(rows) {
  const chunk = (name, body) => {
    const out = Buffer.alloc(12 + body.length);
    out.writeUInt32BE(body.length); out.write(name, 4); body.copy(out, 8);
    out.writeUInt32BE(crc32(out.subarray(4, 8 + body.length)), 8 + body.length);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(rows[0].length); header.writeUInt32BE(rows.length, 4); header[8] = 8; header[9] = 6;
  const raw = Buffer.from(rows.flatMap(row => [0, ...row.flatMap(p => p ? [...p, 255] : [0, 0, 0, 0])]));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
const link = (b, a, zoom) => "?" + new URLSearchParams({ ...(b && { before: "data:image/png;base64," + png(b).toString("base64") }), ...(a && { after: "data:image/png;base64," + png(a).toString("base64") }), ...(zoom && { zoom }) });

// What the page should show at an art pixel: that image's own colour, or nothing. Each sprite stands on the bottom center.
function expected(rows, x, y, width, height) {
  return rows[y - (height - rows.length)]?.[x - Math.floor((width - rows[0].length) / 2)] ?? null;
}
const CHECKER = ["34,34,34", "42,42,42"];
// Compares every screen pixel of the stage with the source of the side it is on. Each art pixel must cover the same whole number.
async function checkSides(page, b, a, split, note) {
  const width = Math.max(b[0].length, a[0].length), height = Math.max(b.length, a.length), box = await page.box();
  // The handle covers some art, so make it clear. It still takes the mouse. The layers under test stay as they are.
  await page.evaluate("document.head.append(Object.assign(document.createElement('style'), { textContent: '.handle { opacity: 0 }' }))");
  const { width: across, rgba } = await page.shot(), scale = across / await page.evaluate("innerWidth");
  const left = Math.round(box.x * scale), top = Math.round(box.y * scale), size = Math.round(box.width * scale / width);
  assert.ok(Math.abs(box.width * scale / width - size) < 0.01, `${note}: an art pixel is ${box.width * scale / width} screen pixels wide`);
  const seam = split * width * size;
  for (let sy = 0; sy < height * size; sy++) for (let sx = 0; sx < width * size; sx++) {
    if (Math.abs(sx + 0.5 - seam) < 2) continue;
    const side = sx < seam ? "Before" : "After", x = Math.floor(sx / size), y = Math.floor(sy / size);
    const want = expected(side === "Before" ? b : a, x, y, width, height), at = ((top + sy) * across + left + sx) * 4;
    const ok = want ? want.every((v, i) => rgba[at + i] === v) : (rgba[at] === 34 || rgba[at] === 42) && rgba[at] === rgba[at + 1] && rgba[at] === rgba[at + 2];
    if (!ok) assert.fail(`${note}: ${side} pixel ${x},${y} shows ${rgba.subarray(at, at + 3)} at screen pixel ${sx},${sy}, expected ${want ?? "the empty checkerboard"}`);
  }
}
const valueNow = "+document.querySelector('.handle').getAttribute('aria-valuenow')";

test("each side of the divider shows its own image, transparent pixels included", { skip }, async () => {
  const pick = random(seed);
  for (let run = 0; run < 8; run++) {
    const same = run % 2 === 0, w = 4 + pick(16), h = 4 + pick(16);
    const b = sprite(pick, w, h), a = sprite(pick, same ? w : 30 + pick(30), same ? h : 30 + pick(30));
    const zoom = run % 4 > 1 ? 1 + pick(5) : 0, tab = await open(link(b, a, zoom));
    await tab.until("document.querySelector('.handle')");
    const note = `COMPARE_SEED=${seed} run ${run}`;
    const box = await tab.box(), split = pick(101) / 100;
    assert.ok(box.y + box.height <= 700 && box.width <= 900, `${note}: both images fit the window`);
    await tab.mouse("mousePressed", box.x + box.width / 2, box.y + box.height / 2);
    for (const at of [0.2, 0.9, split]) {
      // Turning the diff on and off rebuilds the picture, and the drag has to survive it.
      if (at === 0.9) await tab.evaluate("diff.click(), diff.click()");
      await tab.mouse("mouseMoved", box.x + box.width * at, box.y + 20);
      assert.ok(Math.abs(await tab.evaluate(valueNow) - at * 100) <= 1, `${note}: the divider follows the pointer to ${at}`);
    }
    await tab.mouse("mouseReleased", box.x + box.width * split, box.y + 20);
    await checkSides(tab, b, a, split, note);
    await tab.close();
  }
});

test("a touch that scrolls the page leaves the divider alone", { skip }, async () => {
  const pick = random(seed), tab = await open(link(sprite(pick, 8, 40), sprite(pick, 8, 40), 16));
  await tab.until("document.querySelector('.handle')");
  const box = await tab.box(), x = box.x + box.width * 0.8;
  await tab.touch("touchStart", x, 500);
  for (let y = 480; y >= 300; y -= 20) await tab.touch("touchMove", x, y);
  await tab.touch("touchEnd");
  await tab.until("scrollY > 50");
  assert.equal(await tab.evaluate(valueNow), 50);
  await tab.evaluate("scrollTo(0, 0)");
  // A sideways touch is a drag, and a tap moves the divider to the finger.
  await tab.touch("touchStart", box.x + box.width * 0.5, 300);
  for (const at of [0.6, 0.7, 0.8]) await tab.touch("touchMove", box.x + box.width * at, 300);
  await tab.touch("touchEnd");
  assert.ok(Math.abs(await tab.evaluate(valueNow) - 80) <= 1);
  await tab.touch("touchStart", box.x + box.width * 0.25, 300); await tab.touch("touchEnd");
  assert.ok(Math.abs(await tab.evaluate(valueNow) - 25) <= 1);
  await tab.close();
});

test("flip compares the two whole images, and the diff counts every changed pixel", { skip }, async () => {
  const pick = random(seed), b = sprite(pick, 12, 10), a = sprite(pick, 9, 14), note = `COMPARE_SEED=${seed}`;
  const tab = await open(link(b, a));
  await tab.until("document.querySelector('.handle')");
  await tab.key("keyDown", " ", "Space");
  await checkSides(tab, b, a, 1, `${note} holding`);
  await tab.key("keyUp", " ", "Space");
  await checkSides(tab, b, a, 0, `${note} released`);
  // The divider is where it was, and pressing its knob brings it back without a jump, even off center.
  const box = await tab.box(), x = box.x + box.width / 2 + 7, y = box.y + box.height + 14;
  await tab.mouse("mousePressed", x, y); await tab.mouse("mouseReleased", x, y);
  await checkSides(tab, b, a, 0.5, `${note} divider back`);
  // A focused button keeps its own keys.
  await tab.evaluate("document.querySelector('#diff').focus()");
  await tab.key("keyDown", " ", "Space"); await tab.key("keyUp", " ", "Space");
  assert.equal(await tab.evaluate("document.querySelector('#diff').getAttribute('aria-pressed')"), "true");
  let changed = 0;
  for (let y = 0; y < 14; y++) for (let x = 0; x < 12; x++)
    if (String(expected(b, x, y, 12, 14)) !== String(expected(a, x, y, 12, 14))) changed++;
  assert.match(await tab.evaluate("document.querySelector('#changed').textContent"), new RegExp(`^${changed} of 168 pixels changed`), note);
  await tab.close();
});

test("a diff the browser blocks says so and keeps the After label", { skip }, async () => {
  const pick = random(seed), old = join(dir, "old.png"), next = join(dir, "new.png");
  writeFileSync(old, png(sprite(pick, 8, 8))); writeFileSync(next, png(sprite(pick, 8, 8)));
  const tab = await open("?" + new URLSearchParams({ before: pathToFileURL(old).href, after: pathToFileURL(next).href, zoom: "5" }));
  await tab.until("document.querySelector('.handle')");
  assert.equal(await tab.evaluate("document.querySelector('#zoom').value"), "5");
  assert.match(await tab.evaluate("document.querySelector('#dims').textContent"), /old\.png 8×8 .* new\.png 8×8 · 5× zoom/);
  await tab.evaluate("document.querySelector('#diff').click()");
  assert.equal(await tab.evaluate("document.querySelector('.tag.a').textContent"), "After");
  assert.match(await tab.evaluate("document.querySelector('#notice').textContent"), /^No diff/);
  await tab.close();
});

test("a file that is not an image is named, and the last good picture stays where it is", { skip }, async () => {
  const pick = random(seed), tab = await open(link(sprite(pick, 8, 8), sprite(pick, 8, 8)), { width: 500 });
  await tab.until("document.querySelector('.handle')");
  const place = await tab.box();
  await tab.evaluate("diff.click()");
  assert.deepEqual(await tab.box(), place, "a diff count does not move the picture");
  await tab.evaluate("diff.click()");
  const choose = name => tab.evaluate(`{
    const files = new DataTransfer(); files.items.add(new File(["not an image"], "${name}", { type: "image/png" }));
    fileA.files = files.files; fileA.dispatchEvent(new Event("change"));
  }`);
  await choose("broken.png");
  await tab.until("document.querySelector('#notice').textContent");
  assert.equal(await tab.evaluate("document.querySelector('#notice').textContent"), "Could not open broken.png as an image. Still showing the last After image.");
  assert.deepEqual(await tab.box(), place, "a problem does not move the picture");
  await tab.close();
});

test("swap trades the two sides, their names and their problems", { skip }, async () => {
  const pick = random(seed), b = sprite(pick, 12, 10), a = sprite(pick, 9, 14), note = `COMPARE_SEED=${seed}`;
  const tab = await open(link(b, a));
  await tab.until("document.querySelector('.handle')");
  const choose = (input, name, rows) => tab.evaluate(`{
    const files = new DataTransfer(), bytes = Uint8Array.from(atob("${(rows ? png(rows) : Buffer.from("no image")).toString("base64")}"), c => c.charCodeAt());
    files.items.add(new File([bytes], "${name}", { type: "image/png" }));
    ${input}.files = files.files; ${input}.dispatchEvent(new Event("change"));
  }`);
  const text = id => tab.evaluate(`document.querySelector("#${id}").textContent`);
  await choose("fileB", "old.png", b);
  await tab.until("dims.textContent.includes('old.png')");
  await choose("fileA", "broken.png");
  await tab.until("notice.textContent");
  await tab.evaluate("document.querySelector('#swap').click()");
  await checkSides(tab, a, b, 0.5, `${note} swapped`);
  assert.match(await text("dims"), /^Before 9×14 · After old\.png 12×10/);
  assert.equal(await text("notice"), "Could not open broken.png as an image. Still showing the last Before image.");
  assert.deepEqual(await tab.evaluate("[fileB.files[0]?.name, fileA.files[0]?.name]"), ["broken.png", "old.png"]);
  // An image still loading goes with its side. Another swap puts everything back.
  await tab.evaluate(`load("data:image/png;base64,${png(a).toString("base64")}", "before", "late.png"); swap()`);
  await tab.until("dims.textContent.includes('late.png')");
  assert.match(await text("dims"), /^Before old\.png 12×10 · After late\.png 9×14/);
  assert.equal(await text("notice"), "");
  await checkSides(tab, b, a, 0.5, `${note} swapped back`);
  await tab.close();
});

test("the divider answers the keys of a slider", { skip }, async () => {
  const pick = random(seed), tab = await open(link(sprite(pick, 8, 8), sprite(pick, 8, 8)));
  await tab.until("document.querySelector('.handle')");
  await tab.evaluate("document.querySelector('.handle').focus()");
  const values = [];
  for (const key of ["End", "PageDown", "Home", "PageUp", "ArrowRight"]) {
    await tab.key("keyDown", key); await tab.key("keyUp", key);
    values.push(await tab.evaluate(valueNow));
  }
  assert.deepEqual(values, [100, 90, 0, 10, 12]);
  await tab.close();
});
