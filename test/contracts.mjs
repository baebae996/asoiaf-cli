import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
const run = (...args) =>
  execFileSync(process.execPath, [cli, ...args], { encoding: "utf8" });
const json = (...args) => JSON.parse(run(...args, "--format", "json"));
const groups = {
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
