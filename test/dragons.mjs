import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Catalog } from "../dist/core/catalog.js";
import { dragonState, records } from "../dist/dragon/state.js";
import { mounts } from "../dist/faction/forces.js";
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
function invoke(...args) {
  return spawnSync(
    process.execPath,
    [cli, "dragon", ...args, "--format", "json"],
    { encoding: "utf8", timeout: 5000 },
  );
}
function query(...args) {
  const r = invoke(...args);
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}
function fail(...args) {
  const r = invoke(...args);
  assert.notEqual(r.status, 0);
  assert.equal(r.stdout, "");
}
const list = (...args) => query("list", ...args).data;
const names = (rows) => rows.map((r) => r.name);
const finale = [
  "--status",
  "alive",
  "--at",
  "S03E08",
  "--sort",
  "size",
  "--riders",
];
test("season three acceptance: all surviving recorded bonds, including the unaffiliated", () => {
  const rows = list(...finale);
  assert.deepEqual(names(rows), [
    "Vhagar",
    "Vermithor",
    "Caraxes",
    "Dreamfyre",
    "Sheepstealer",
    "Silverwing",
    "Syrax",
    "Moondancer",
    "Stormcloud",
    "Tyraxes",
    "Seasmoke",
    "Sunfyre",
    "Tessarion",
  ]);
  assert.deepEqual(
    rows.map((r) => r.rider),
    [
      "Aemond Targaryen",
      "Hugh Hammer",
      "Daemon Targaryen",
      "None",
      "Rhaena Targaryen",
      "Ulf White",
      "Rhaenyra Targaryen",
      "Baela Targaryen",
      "Aegon III Targaryen",
      "Joffrey Velaryon",
      "Addam of Hull",
      "Aegon II Targaryen",
      "Daeron Targaryen",
    ],
  );
  assert.equal(rows[3].relation, "unclaimed");
  assert.equal(rows.at(-1).relation, "rider missing");
  assert.equal(rows.at(-1).condition, "unknown");
  assert.deepEqual(names(rows.filter((r) => r.relation === "bonded")), [
    "Stormcloud",
    "Tyraxes",
  ]);
  assert.ok(
    rows.every((r) => r.status === "alive" && r.lastRecord <= "S03E08"),
  );
  assert.deepEqual(
    rows.slice(-3).map((r) => r.size),
    ["Unknown", "Unknown", "Unknown"],
  );
  assert.deepEqual(list(...finale, "--limit", "2"), rows.slice(0, 2));
  assert.deepEqual(
    list("--at", "S03", "--sort", "size", "--status", "alive", "--riders"),
    rows,
  );
});
test("current, latest and historical rider queries have different semantics", () => {
  assert.deepEqual(query("riders", "Dreamfyre").data.riders, [
    "Helaena Targaryen",
  ]);
  assert.equal(query("riders", "Dreamfyre", "--current").data.rider, "None");
  assert.equal(
    query("riders", "Dreamfyre", "--at", "S03E07").data.rider,
    "Helaena Targaryen",
  );
  assert.equal(
    query("riders", "Seasmoke", "--at", "S02E05").data.rider,
    "None",
  );
  assert.equal(
    query("riders", "Seasmoke", "--at", "S02E06").data.rider,
    "Addam of Hull",
  );
  assert.deepEqual(
    query("riders", "Vhagar", "--history", "--at", "S01E06").data.riders,
    ["Visenya Targaryen", "Baelon Targaryen", "Laena Velaryon"],
  );
  assert.deepEqual(list("--rider", "Laena", "--at", "S01E07"), []);
  assert.deepEqual(names(list("--rider", "Laena")), ["Vhagar"]);
  fail("riders", "Syrax", "--current", "--history");
});
test("wild identifications, injury and missing records do not invent deaths", () => {
  assert.deepEqual(names(list("--wild", "--at", "S02")), [
    "Cannibal",
    "Grey Ghost",
    "Sheepstealer",
  ]);
  assert.deepEqual(names(list("--wild", "--at", "S03E01")), [
    "Cannibal",
    "Grey Ghost",
  ]);
  assert.deepEqual(list("--wild", "--status", "alive", "--at", "S03"), []);
  assert.equal(
    query("info", "The Cannibal", "--at", "S03").data.status,
    "unknown",
  );
  assert.deepEqual(names(list("--condition", "missing", "--at", "S01E02")), [
    "Vhagar",
  ]);
  assert.deepEqual(names(list("--condition", "injured", "--at", "S03E07")), [
    "Sheepstealer",
    "Sunfyre",
  ]);
  assert.equal(query("Sunfyre", "--at", "S02").data.status, "unknown");
  assert.equal(query("Sunfyre", "--at", "S03E07").data.status, "alive");
  assert.equal(query("info", "Vermax", "--at", "S03E01").data.status, "dead");
  assert.ok(names(list("--status", "dead", "--at", "S02")).includes("Meleys"));
});
test("early snapshots hide later riders, traits and sources", () => {
  const early = query(
    "Stormcloud",
    "--at",
    "S01E01",
    "--detail",
    "detailed",
    "--source",
  );
  assert.equal(early.data.status, "unknown");
  assert.deepEqual(early.sources, []);
  assert.doesNotMatch(JSON.stringify(early), /Aegon|S02|S03/);
  assert.doesNotMatch(
    JSON.stringify(
      query(
        "compare",
        "Dreamfyre",
        "Silverwing",
        "--at",
        "S02E05",
        "--detail",
        "detailed",
        "--source",
      ),
    ),
    /Ulf|Tumbleton|S03/,
  );
  assert.equal(query("Dreamfyre").data.status, undefined);
  fail("list", "--at", "S02E09");
  fail("list", "--status", "alive", "--canon", "both");
  fail("list", "--sort", "weight");
  fail("compare", "Syrax", "Vhagar", "--at", "S02", "--canon", "book");
});
test("comparisons and filtered lists use the same cutoff, groups and source limits", () => {
  const limited = query("list", ...finale, "--limit", "1", "--source");
  assert.doesNotMatch(JSON.stringify(limited.sources), /Vermithor|Daeron/);
  const cmp = query(
    "compare",
    "Seasmoke",
    "Vermithor",
    "Vhagar",
    "Dreamfyre",
    "--sort",
    "size",
    "--at",
    "S03",
  ).data;
  assert.deepEqual(names(cmp), [
    "Vhagar",
    "Vermithor",
    "Dreamfyre",
    "Seasmoke",
  ]);
  assert.equal(cmp[2].rider, "None");
  assert.deepEqual(
    names(list("--at", "S03E07", "--faction", "green", "--rider", "Ulf")),
    ["Silverwing"],
  );
  assert.deepEqual(
    list("--at", "S03E08", "--faction", "green", "--rider", "Ulf"),
    [],
  );
  assert.deepEqual(
    names(list("--at", "S03E07", "--faction", "green", "--rider", "Helaena")),
    ["Dreamfyre"],
  );
});
test("26 episode boundaries agree across the show catalog and faction rosters", () => {
  const db = new Catalog("show", "legal");
  assert.deepEqual(Object.keys(records).sort(), names(db.dragons).sort());
  for (const d of db.dragons) {
    const r = records[d.name];
    assert.deepEqual(r.sightings, [...new Set(r.sightings)].sort());
  }
  for (const season of [1, 2, 3])
    for (let i = 1; i <= (season === 1 ? 10 : 8); i++) {
      const at = "S0" + season + "E" + String(i).padStart(2, "0");
      for (const d of db.dragons) {
        const s = dragonState(db, d, at);
        if (s.lastRecord?.startsWith("S")) assert.ok(s.lastRecord <= at);
        if (s.wild || s.status === "dead") assert.equal(s.active, undefined);
        if (s.active) assert.equal(s.history.at(-1), s.rider);
      }
      for (const side of ["black", "green", "triarchy"])
        for (const mount of mounts(side, { detail: "simple", at })) {
          const s = dragonState(db, db.dragon(mount.dragon), at);
          assert.equal(s.rider, mount.rider, at + " " + mount.dragon);
        }
    }
});
