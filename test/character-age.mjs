import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
function run(...args) {
  return spawnSync(process.execPath, [cli, "c", ...args, "--format", "json"], {
    encoding: "utf8",
    timeout: 5000,
  });
}
function query(...args) {
  const r = run(...args);
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}
const age = (name, at) => query("age", name, ...(at ? ["--at", at] : [])).data;
test("age respects the show time jumps and the episode boundary", () => {
  assert.equal(age("Rhaenyra", "s01e01").age, 15);
  assert.equal(age("Rhaenyra", "S01E06").age, 29);
  assert.equal(age("Rhaenyra", "S03E01").age, 35);
  assert.equal(age("Jace", "S01E05").ageStatus, "not born");
  assert.equal(age("Joffrey", "S01E06").age, 0);
  assert.equal(age("Luke", "S01E09").ageStatus, "estimated");
  assert.equal(age("Luke", "S01").ageStatus, "at death");
  assert.equal(age("Luke").age, 14);
  assert.equal(age("Jace", "S02").ageStatus, "estimated");
  assert.equal(age("Jace", "S03E01").ageStatus, "at death");
});
test("age distinguishes missing data, season-only evidence and unsupported requests", () => {
  assert.equal(age("Ormund").age, null);
  assert.equal(age("Aemond", "S02").age, 16);
  assert.equal(age("Aemond", "S01E01").age, null);
  assert.equal(age("Rhaenyra").at, "S03E08");
  for (const flags of [
    ["--at", "S03E09"],
    ["--canon", "book"],
    ["--canon", "both"],
  ])
    assert.notEqual(run("age", "Rhaenyra", ...flags).status, 0);
});
