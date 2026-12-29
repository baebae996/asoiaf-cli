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

const children = (name, ...args) => query("children", name, ...args);
const both = ["--lineage", "both"];
test("Rhaenyra at S03E01: six unique children in order, two parentages and age evidence", () => {
  const r = children(
    "Rhaenyra",
    "--at",
    "S03E01",
    ...both,
    "--ages",
    "--detail",
    "detailed",
  );
  assert.equal(r.lineage, "both");
  assert.equal(r.at, "S03E01");
  assert.deepEqual(
    r.data.map((p) => p.name.split(" ")[0]),
    ["Jacaerys", "Lucerys", "Joffrey", "Aegon", "Viserys", "Visenya"],
  );
  assert.deepEqual(
    r.data.map((p) => p.age),
    [16, 14, 6, 4, 2, null],
  );
  assert.deepEqual(
    r.data.map((p) => p.ageStatus),
    [
      "at death",
      "at death",
      "estimated",
      "estimated",
      "estimated",
      "stillborn",
    ],
  );
  for (const [index, p] of r.data.entries()) {
    assert.equal(p.mother, "Rhaenyra Targaryen");
    assert.equal(
      p.legalFather,
      index < 3 ? "Laenor Velaryon" : "Daemon Targaryen",
    );
    assert.equal(
      p.biologicalFather,
      index < 3 ? "Harwin Strong" : "Daemon Targaryen",
    );
    assert.equal(p.basis, age(p.name, r.at).basis);
  }
});
test("dated children do not leak later births or disclosures, even via sources", () => {
  for (const [at, n] of [
    ["S01E05", 0],
    ["S01E06", 3],
    ["S01E08", 5],
    ["S01E10", 6],
  ]) {
    const r = children("Rhaenyra", "--at", at, "--source", ...both);
    assert.equal(r.data.length, n);
    if (n < 6) assert.doesNotMatch(JSON.stringify(r), /Visenya/);
    assert.ok(r.data.every((c) => !("age" in c)));
  }
  assert.doesNotMatch(
    JSON.stringify(children("Corlys", "--at", "S01E01", "--source")),
    /Addam|Alyn/,
  );
  assert.equal(children("Alicent", "--at", "S02E02").data.length, 4);
  assert.equal(
    children("Rhaenyra", "--at", "S02", "--ages").data[0].ageStatus,
    "estimated",
  );
});
test("a parent can match only one lineage without losing children in combined mode", () => {
  assert.equal(children("Harwin").data.length, 0);
  assert.equal(children("Harwin", ...both).data.length, 3);
  assert.equal(children("Laenor", ...both).data.length, 3);
  assert.equal(children("Laenor", "--lineage", "biological").data.length, 0);
  assert.equal(
    children("Harwin", "--lineage", "biological").data[0].legalFather,
    undefined,
  );
  assert.equal(
    children("Rhaenyra", "--limit", "2", "--source").sources.length,
    3,
  );
});
test("book children retain disputed fathers and cannot inherit show dates", () => {
  const [show, book] = children("Laenor", "--canon", "both", ...both);
  assert.equal(show.data[0].biologicalFather, "Harwin Strong");
  assert.equal(book.data[0].biologicalFather, "Unknown");
  for (const flags of [["--at", "S01"], ["--ages"]])
    assert.notEqual(
      run("children", "Rhaenyra", "--canon", "both", ...flags).status,
      0,
    );
  assert.notEqual(run("children", "Rhaenyra", "--at", "S01E11").status, 0);
});

test("relative birth order survives missing years and book overrides", () => {
  const names = (r) => r.data.map((p) => p.name.split(" ")[0]);
  assert.deepEqual(names(children("Viserys I Targaryen", "--at", "S02")), [
    "Rhaenyra",
    "Baelon",
    "Aegon",
    "Helaena",
    "Aemond",
    "Daeron",
  ]);
  assert.deepEqual(names(children("Rhaenyra", "--canon", "book")), [
    "Jacaerys",
    "Lucerys",
    "Joffrey",
    "Aegon",
    "Viserys",
    "Visenya",
  ]);
});
