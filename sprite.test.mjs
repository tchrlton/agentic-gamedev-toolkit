import assert from "node:assert/strict";
import { deflateSync } from "node:zlib";
import test from "node:test";
import { compare, decodePng, measure } from "./sprite.mjs";

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = bytes => { let c = 0xffffffff; for (const b of bytes) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(name, body) {
  const out = Buffer.alloc(12 + body.length), tag = Buffer.from(name, "latin1");
  out.writeUInt32BE(body.length, 0); tag.copy(out, 4); body.copy(out, 8);
  out.writeUInt32BE(crc(Buffer.concat([tag, body])), 8 + body.length);
  return out;
}
// Encodes RGBA rows with the given filter byte so the decoder's filters are exercised.
function png(width, height, pixel, filter = 0) {
  const header = Buffer.alloc(13); header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 6;
  const raw = Buffer.alloc((width * 4 + 1) * height), plain = Buffer.alloc(width * 4 * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) plain.set(pixel(x, y), (y * width + x) * 4);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = filter;
    for (let i = 0; i < width * 4; i++) {
      const v = plain[y * width * 4 + i], up = y ? plain[(y - 1) * width * 4 + i] : 0;
      raw[y * (width * 4 + 1) + 1 + i] = (v - (filter === 2 ? up : 0)) & 255;
    }
  }
  return new Uint8Array(Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}
const CLEAR = [0, 0, 0, 0], INK = [20, 16, 24, 255], SKIN = [230, 180, 140, 255], NOISE = [255, 255, 255, 255];
// An 8x12 canvas with a 4x8 outlined body standing two rows above the bottom.
const figure = (x, y) => x < 2 || x > 5 || y < 2 || y > 9 ? CLEAR : x === 2 || x === 5 || y === 2 || y === 9 ? INK : SKIN;

test("measures body size, foot gap, palette and outline from a decoded PNG", () => {
  for (const filter of [0, 2]) {
    const m = measure(decodePng(png(8, 12, figure, filter)));
    assert.deepEqual(m, { width: 8, height: 12, bodyWidth: 4, bodyHeight: 8, footGap: 2, colors: 2, partialAlpha: 0, isolated: 0, outlineShare: 1 });
  }
});

test("flags a stray highlight and a taller body against matching references", () => {
  const refs = [measure(decodePng(png(8, 12, figure)))];
  const noisy = (x, y) => x === 3 && y === 5 ? NOISE : y === 1 && x >= 2 && x <= 5 ? INK : figure(x, y);
  const findings = compare(measure(decodePng(png(8, 12, noisy))), refs);
  assert.deepEqual(findings.map(f => f.metric).sort(), ["bodyHeight", "colors", "isolated"]);
});

test("rejects files that are not PNGs", () => {
  assert.throws(() => decodePng(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])), /Not a PNG/);
});
