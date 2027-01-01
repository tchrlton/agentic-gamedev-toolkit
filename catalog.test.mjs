import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

// The twelve historical disciplines are the table rows that pair a local skill with a GameDev Craft one,
// so a skill added outside the table needs no edit here.
test("the original skill catalog maps every discipline to a separate external reference", () => {
  const rows = readFileSync("resources/README.md", "utf8").split("\n").filter(line => line.includes("/skills/gamedev-craft-"));
  const pairs = rows.map(row => [/\]\(\.\.\/skills\/([\w-]+)\/SKILL\.md\)/.exec(row)?.[1], /\/skills\/gamedev-craft-([\w-]+)\)/.exec(row)?.[1]]);
  assert.equal(pairs.length, 12);
  for (const [local] of pairs) assert.ok(local && existsSync(`skills/${local}/SKILL.md`), `${local} exists`);
  assert.equal(new Set(pairs.map(([local]) => local)).size, 12);
  assert.equal(new Set(pairs.map(([, external]) => external)).size, 12);
});

// Rules that hold for any catalog, so a new skill or a renamed file needs no edit here.
test("every skill is named after its folder, listed once, and every local link and eval target exists", () => {
  const index = readFileSync("resources/README.md", "utf8");
  for (const name of readdirSync("skills")) {
    const skill = readFileSync(`skills/${name}/SKILL.md`, "utf8");
    assert.match(skill, new RegExp(`^name: ${name}\\r?$`, "m"), `${name} names its folder`);
    assert.match(skill, /^description: [^:\r\n]+\r?$/m, `${name} has a one-line description without a colon`);
    assert.equal(index.split(`](../skills/${name}/SKILL.md)`).length, 2, `${name} is linked once from resources/README.md`);
  }
  const skillDocs = readdirSync("skills", { recursive: true })
    .filter(path => path.endsWith(".md"))
    .map(path => join("skills", path));
  for (const doc of ["README.md", "resources/README.md", "docs/decisions.md", "evals/README.md", "research/README.md", ...skillDocs]) {
    for (const [, target] of readFileSync(doc, "utf8").matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^([a-z]+:|#)/.test(target)) continue;
      assert.ok(existsSync(join(dirname(doc), target.split("#")[0])), `${doc} links to missing file ${target}`);
    }
  }
  for (const { id, skill } of JSON.parse(readFileSync("evals/cases.json", "utf8")))
    if (skill) assert.ok(existsSync(`skills/${skill}/SKILL.md`), `eval ${id} routes to an existing skill`);
});
