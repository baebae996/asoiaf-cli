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

import { diagram } from "../dist/render/diagram.js";

for (const house of ["Hightower", "Targaryen"]) {
  for (const opts of [
    [],
    ["--include-spouses", "--include-branches"],
    ["--include-spouses", "--riders"],
  ]) {
    test([house, "SVG", ...opts].join(" "), () => {
      const data = query("house", "tree", house, ...opts);
      const svg = diagram(data, "svg");
      assert.doesNotMatch(svg, /NaN|Infinity|undefined|>(line|child|sibling)</);
      const people = new Set(
        data.edges
          .flatMap((e) => [e.from, e.to])
          .filter((n) => !n.startsWith("House ")),
      );
      const cards = [
        ...svg.matchAll(
          /<g><title>([^<]+)<\/title>\s*<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g,
        ),
      ].map(([, name, x, y, w, h]) => ({
        name,
        x: +x,
        y: +y,
        right: +x + +w,
        bottom: +y + +h,
      }));
      assert.equal(cards.length, people.size);
      assert.deepEqual(new Set(cards.map((c) => c.name)), people);
      const [, left, top, width, height] = svg
        .match(/viewBox="([-\d.]+) (\d+) ([\d.]+) ([\d.]+)"/)
        .map(Number);
      for (const c of cards) {
        assert.ok(
          c.x > left &&
            c.y > top &&
            c.right < left + width &&
            c.bottom < top + height,
        );
        for (const other of cards)
          if (other !== c)
            assert.ok(
              c.right <= other.x ||
                c.x >= other.right ||
                c.bottom <= other.y ||
                c.y >= other.bottom,
            );
      }
      // Check the actual exported segments, not just the node positions.
      for (const [, d] of svg.matchAll(
        /<path d="([^"]+)" fill="none" stroke="#698498"/g,
      )) {
        let x, y;
        for (const [, op, a, b] of d.matchAll(
          /([MVH])([-\d.]+)(?: ([-\d.]+))?/g,
        )) {
          const nx = op === "V" ? x : +a,
            ny = op === "H" ? y : op === "M" ? +b : +a;
          if (op !== "M")
            for (const c of cards)
              assert.ok(
                Math.max(nx, x) <= c.x ||
                  Math.min(nx, x) >= c.right ||
                  Math.max(ny, y) <= c.y ||
                  Math.min(ny, y) >= c.bottom,
                `${d} intersects ${c.name}`,
              );
          x = nx;
          y = ny;
        }
      }
    });
  }
}
