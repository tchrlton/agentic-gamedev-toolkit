import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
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

// Rules that hold for any catalog, so a new skill or a renamed file needs no edit here.
test("every skill is named after its folder, listed once, and every local link and eval target exists", () => {
  const index = readFileSync("resources/README.md", "utf8");
  for (const name of readdirSync("skills")) {
    const skill = readFileSync(`skills/${name}/SKILL.md`, "utf8");
    assert.match(skill, new RegExp(`^name: ${name}\\r?$`, "m"), `${name} names its folder`);
    assert.equal(index.split(`](../skills/${name}/SKILL.md)`).length, 2, `${name} is linked once from resources/README.md`);
  }
  for (const doc of ["README.md", "resources/README.md", "docs/decisions.md", "evals/README.md", "research/README.md"]) {
    for (const [, target] of readFileSync(doc, "utf8").matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^([a-z]+:|#)/.test(target)) continue;
      assert.ok(existsSync(join(dirname(doc), target.split("#")[0])), `${doc} links to ${target}, which exists`);
    }
  }
  for (const { id, skill } of JSON.parse(readFileSync("evals/cases.json", "utf8")))
    if (skill) assert.ok(existsSync(`skills/${skill}/SKILL.md`), `eval ${id} routes to an existing skill`);
});
