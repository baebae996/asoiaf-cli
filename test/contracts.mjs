import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
const run = (...args) =>
  execFileSync(process.execPath, [cli, ...args], { encoding: "utf8" });
const json = (...args) => JSON.parse(run(...args, "--format", "json"));
const groups = {
  episode: ["ep", "changes info list previous recap search storylines"],
  character: [
    "c",
    "age aliases ancestors children descendants dragon family info list relation timeline titles tree",
  ],
  dragon: ["d", "compare info list riders"],
  faction: ["f", "allegiance compare dragons info list members territories"],
  house: [
    "h",
    "branches dragons heads history info lands liege list members relation succession tree vassals",
  ],
  institution: ["i", "holders info list members"],
  map: ["m", "compare control info list locate nearby strategy"],
  military: ["mil", "info list map participants"],
  timeline: ["t", "info jumps list"],
};
test("fresh build exposes all public commands through full names and aliases", () => {
  for (const [name, [alias, commands]] of Object.entries(groups)) {
    for (const key of [name, alias]) {
      const help = run(key, "--help").split("Commands:")[1];
      const names = Array.from(
        help.matchAll(/^  ([a-z]+)\s/gm),
        (m) => m[1],
      ).filter((n) => n !== "help");
      assert.deepEqual(names.sort(), commands.split(" "), key);
    }
  }
  assert.match(run("relation", "--help"), /relation .*<a> <b>/);
});
test("credit filters validate covered episodes independently of --at", () => {
  for (const ep of ["S01", "S01E11", "S03E09", "S04E01"])
    assert.notEqual(
      spawnSync(process.execPath, [cli, "c", "list", "--episode", ep]).status,
      0,
    );
  assert.deepEqual(
    json("c", "list", "--episode", "s01e10"),
    json("c", "list", "--episode", "S01E10"),
  );
});
test("court aliases and office lookup produce consistent cast results", () => {
  const queen = (side) =>
    json("c", "list", "--title", "Queen", "--at", "S02E03", "--faction", side)
      .data;
  assert.equal(queen("black")[0].name, "Rhaenyra Targaryen");
  for (const alias of ["blacks", "The Blacks"])
    assert.deepEqual(queen(alias), queen("black"));
  const at = ["--at", "S02E06", "--faction", "The Greens"];
  const official = json("i", "holders", "Master of Law", ...at).data[0].holder;
  assert.equal(official, "Jasper Wylde");
  assert.equal(
    json("c", "list", "--title", "Master of Law", ...at).data[0].name,
    official,
  );
});
test("a dated rider filter never uses a later bond", () => {
  const princes = (at) =>
    json("c", "list", "--title", "Prince", "--rider", ...at).data.map(
      (p) => p.name,
    );
  assert.deepEqual(princes(["--at", "S01E03"]), ["Daemon Targaryen"]);
  assert.ok(princes(["--at", "S01E06"]).includes("Aegon II Targaryen"));
  assert.ok(princes([]).includes("Aegon II Targaryen"));
});
test("year and count filters scope sources to visible records", () => {
  const timeline = (...flags) =>
    json("c", "timeline", "Criston", "--source", ...flags);
  for (const result of [
    timeline("--limit", "1"),
    timeline("--from", "112", "--to", "112"),
  ]) {
    assert.equal(result.sources.length, 2);
    assert.ok(result.data.every((r) => !("page" in r)));
    assert.doesNotMatch(
      result.sources.join(),
      /Hand_of_the_King|Butcher|Duskendale/,
    );
  }
  const holders = json(
    "i",
    "holders",
    "Hand",
    "--at",
    "S03E01",
    "--source",
    "--limit",
    "1",
  );
  assert.equal(holders.data.length, 1);
  assert.doesNotMatch(holders.sources.join(), /Corlys/);
  assert.equal(json("f", "list", "--source", "--limit", "1").sources.length, 1);
});
test("generation queries cite only the root and displayed relative", () => {
  for (const cmd of ["ancestors", "descendants"]) {
    const result = json("c", cmd, "Rhaenyra", "--limit", "1", "--source");
    assert.equal(result.sources.length, 2);
    assert.deepEqual(
      result.sources,
      json("c", cmd, "Rhaenyra", "--source").sources.slice(0, 2),
    );
  }
});
