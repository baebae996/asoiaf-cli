import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { pedigree } from "../dist/render/pedigree.js";

function query(...args) {
  return JSON.parse(
    execFileSync(process.execPath, [
      "dist/cli.js",
      ...args,
      "--format",
      "json",
    ]),
  );
}
test("Hightower: separate siblings, shared children and spouses", () => {
  const { root, edges } = query(
    "house",
    "tree",
    "Hightower",
    "--include-spouses",
  );
  const tree = pedigree(root, edges);
  assert.equal(tree.siblings.length, 1);
  assert.equal(tree.people.length, 8);
  const homes = tree.families.filter((f) =>
    f.children.includes("Ormund Hightower"),
  );
  assert.equal(homes.length, 1);
  assert.deepEqual(homes[0].parents, ["Hobert Hightower", "Lynesse Hightower"]);
  assert.ok(homes[0].married);
  assert.equal(tree.level.get("Viserys I Targaryen"), 1);
});
test("Targaryen: shared descendants follow the longer descent regardless of edge order", () => {
  const { root, edges } = query(
    "house",
    "tree",
    "Targaryen",
    "--include-spouses",
    "--include-branches",
  );
  for (const order of [edges, [...edges].reverse()]) {
    const { level, families } = pedigree(root, order);
    assert.equal(
      level.get("Daemon Targaryen") + 1,
      level.get("Rhaenyra Targaryen"),
    );
    assert.equal(
      level.get("Rhaenyra Targaryen") + 1,
      level.get("Aegon III Targaryen"),
    );
    assert.equal(
      families
        .flatMap((f) => f.children)
        .filter((n) => n === "Aegon III Targaryen").length,
      1,
    );
  }
});
