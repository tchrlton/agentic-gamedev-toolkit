import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

test("the original skill catalog maps every discipline to a separate external reference", () => {
  const index = readFileSync("resources/README.md","utf8");
  const names = readdirSync("skills").filter(name => name !== "game-writing");
  assert.equal(names.length,12);
  const references = new Set();
  for (const name of names) {
    const rows = index.split("\n").filter(line => line.includes("../skills/"+name+"/SKILL.md"));
    assert.equal(rows.length,1);
    const link = rows[0].match(/\/skills\/gamedev-craft-([\w-]+)\)/);
    assert.ok(link);
    references.add(link[1]);
    const skill = readFileSync("skills/"+name+"/SKILL.md","utf8").replaceAll("\r\n","\n");
    assert.equal(/^name: (.+)$/m.exec(skill)?.[1],name);
    assert.match(skill,/^description: [^:\n]+$/m);
  }
  assert.equal(references.size,12);
  assert.match(index, /\]\(\.\.\/skills\/game-writing\/SKILL\.md\)/);
  assert.match(readFileSync("skills/game-writing/SKILL.md", "utf8"), /^name: game-writing\r?$/m);
});
