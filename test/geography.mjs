import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { places } from "../dist/map/places.js";
import { battles } from "../dist/military/battles.js";
import { holdings } from "../dist/map/holdings.js";
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
function invoke(...args) {
  return spawnSync(process.execPath, [cli, ...args], {
    encoding: "utf8",
    env: { ...process.env, ASOIAF_MAP: "" },
    timeout: 5000,
  });
}
function json(...args) {
  const r = invoke(...args, "--format", "json");
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}
function fail(pattern, ...args) {
  const r = invoke(...args);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, pattern);
  assert.equal(r.stdout, "");
}
test("places, aliases, compound types and independently checked markers", () => {
  assert.equal(new Set(places.map((p) => p.name)).size, places.length);
  assert.equal(json("Tumbletn").data.house, "Footly");
  assert.equal(json("Hightower").data.name, "House Hightower");
  assert.equal(json("m", "Hightower").data.name, "The Hightower");
  assert.deepEqual(
    json(
      "map",
      "list",
      "--continent",
      "Westeros",
      "--region",
      "The Reach",
      "--type",
      "port",
      "--house",
      "House Hightower",
    ).data.map((r) => r.name),
    ["Oldtown"],
  );
  assert.equal(
    json("m", "locate", "Oldtown", "--nearby").data.landmarks.length,
    5,
  );
  assert.equal(
    json("m", "nearby", "Harrenhal", "--type", "castle", "--limit", "3").data
      .length,
    3,
  );
  assert.equal(
    json("m", "compare", "Oldtown", "Harrenhal", "Tumbleton").data.length,
    3,
  );
  assert.match(json("m", "strategy", "Harrenhal").data.terrain, /Gods Eye/);
  fail(/No verified/, "m", "locate", "Driftmark");
  assert.match(json("m", "strategy", "Driftmark").data.importance, /Velaryon/);
  fail(/No strategic/, "m", "strategy", "Hull");
  fail(/ASOIAF_MAP/, "m", "locate", "Oldtown", "--format", "svg");
  fail(/Only show/, "m", "list", "--canon", "book");
});
test("holdings separate control, traditional rule and the liege", () => {
  for (const name of Object.keys(holdings))
    assert.ok(places.some((p) => p.name === name));
  const q = (at) => json("m", "control", "Harrenhal", "--at", at, "--source");
  assert.equal(q("S01").data.side, "Unknown");
  assert.equal(q("S02E03").data.traditionalHouse, "Strong");
  assert.equal(q("S02E03").data.liege, "Tully");
  assert.equal(q("S02E03").data.holder, "Daemon Targaryen");
  assert.doesNotMatch(JSON.stringify(q("S02")), /Retaking|Aemond|S03/);
  assert.equal(q("S03E02").data.side, "green");
  assert.equal(q("S03E04").data.side, "Unknown");
  assert.equal(
    json(
      "f",
      "territories",
      "green",
      "--region",
      "Reach",
      "--type",
      "town",
      "--at",
      "S03E04",
    ).data[0].name,
    "Tumbleton",
  );
  fail(/--detail detailed/, "map", "control", "Harrenhal", "--history");
});
test("first allegiance, as-of views and source boundaries", () => {
  assert.equal(json("f", "list").data.length, 3);
  assert.equal(json("f", "blacks", "--at", "S01E01").data.status, "Unknown");
  const first = json("f", "allegiance", "Ulf", "--source");
  assert.equal(first.data.side, "black");
  assert.doesNotMatch(JSON.stringify(first), /green|S03|Tumbleton|Ormund/i);
  assert.equal(json("c", "Ulf").data.faction, "black");
  assert.equal(
    json("f", "allegiance", "Ulf", "--at", "S02E06").data.side,
    "Unknown",
  );
  const history = json(
    "f",
    "allegiance",
    "Ulf",
    "--at",
    "S03E07",
    "--history",
    "--detail",
    "detailed",
    "--source",
  );
  assert.deepEqual(
    history.data.history.map((e) => e.side),
    ["black", "green"],
  );
  assert.doesNotMatch(JSON.stringify(history), /S03E08|Battle_of_Tumbleton/);
  assert.equal(
    json("f", "allegiance", "Ulf", "--at", "S03E08").data.side,
    "Unknown",
  );
  assert.equal(json("f", "allegiance", "Targaryen").data.side, "divided");
  assert.equal(json("h", "Bracken").data.faction, "green");
  assert.equal(
    json("h", "Bracken", "--detail", "detailed").data.faction,
    "black",
  );
  assert.ok(
    json(
      "f",
      "members",
      "black",
      "--at",
      "S02",
      "--region",
      "Riverlands",
      "--type",
      "house",
    ).data.some((r) => r.name === "House Bracken"),
  );
  fail(/--detail detailed/, "f", "allegiance", "Ulf", "--history");
  for (const at of ["S02E09", "S04", "S01E00", "S02E2"])
    fail(/Expected/, "f", "members", "green", "--at", at);
});
test("rider continuity and consistent alliance counts", () => {
  for (const [side, at] of [
    ["black", "S02"],
    ["green", "S03E07"],
  ]) {
    const row = json("f", "dragons", side, "--rider", "Ulf", "--at", at)
      .data[0];
    assert.equal(row.dragon, "Silverwing");
    assert.equal(row.rider, "Ulf White");
    const compare = json(
      "f",
      "compare",
      side,
      "triarchy",
      "--type",
      "dragon",
      "--at",
      at,
    ).data[0];
    assert.equal(
      compare.dragonCount,
      json("f", "dragons", side, "--at", at).data.length,
    );
    assert.ok(compare.dragons.includes("Silverwing"));
  }
  assert.ok(
    !json("f", "dragons", "black", "--at", "S02E04").data.some(
      (r) => r.dragon === "Meleys",
    ),
  );
});
test("battle coverage, ambiguous sites, side filters and omitted outcomes", () => {
  assert.equal(json("mil", "list").data.length, 12);
  assert.equal(json("mil", "list", "--season", "3").data.length, 6);
  assert.equal(
    json(
      "mil",
      "list",
      "--season",
      "3",
      "--type",
      "raid",
      "--type",
      "occupation",
    ).data.length,
    4,
  );
  assert.equal(json("mil", "list", "--faction", "triarchy").data.length, 2);
  fail(/Occupation.*First Battle/, "mil", "Tumbleton");
  assert.equal(json("mil", "Fishfeed").data.outcome, undefined);
  assert.match(
    json("mil", "Fishfeed", "--detail", "detailed").data.outcome,
    /western host/,
  );
  assert.ok(
    json(
      "mil",
      "participants",
      "The Gullet",
      "--type",
      "dragon",
      "--faction",
      "black",
    ).data.some((r) => r.name === "Vermax"),
  );
  for (const b of battles) {
    const p = places.find((p) => p.name === b.location);
    if (p?.point)
      assert.equal(json("mil", "map", b.name).data.landmark, b.location);
    else fail(/No verified/, "mil", "map", b.name);
  }
});

test("atlas positions match labeled landmarks and do not split a shared symbol", () => {
  const markers = places.filter((p) => p.point);
  assert.equal(
    new Set(markers.map((p) => p.point.join())).size,
    markers.length,
  );
  for (const [name, x, y] of [
    ["Rosby", 1000, 2269],
    ["Riverrun", 666, 2025],
    ["Lannisport", 369, 2237],
    ["Evenfall Hall", 1239, 2486],
    ["Oldtown", 388, 2829],
    ["Tumbleton", 840, 2384],
  ]) {
    const [u, v] = markers.find((p) => p.name === name).point;
    assert.ok(
      Math.hypot((u * 4642) / 2000 - x, (v * 4642) / 2000 - y) < 3,
      name,
    );
  }
  assert.equal(json("map", "Casterly Rock").data.house, "Lannister");
  fail(/No verified/, "m", "locate", "Casterly Rock");
  assert.ok(
    !json("m", "nearby", "Lannisport").data.some(
      (p) => p.name === "Casterly Rock",
    ),
  );
});

test("allegiance and rider windows start and end on the documented episode", () => {
  const names = (side, at) =>
    json("f", "members", side, "--at", at).data.map((r) => r.name);
  const dragons = (side, at) =>
    json("f", "dragons", side, "--at", at).data.map((r) => r.dragon);
  assert.ok(names("green", "S02E01").includes("Ormund Hightower"));
  assert.ok(names("green", "S02E01").includes("House Hightower"));
  assert.deepEqual(dragons("green", "S01E09").sort(), ["Sunfyre", "Vhagar"]);
  assert.ok(dragons("black", "S01E10").includes("Moondancer"));
  assert.ok(!dragons("green", "S02E06").includes("Tessarion"));
  assert.ok(dragons("green", "S02E07").includes("Tessarion"));
  assert.ok(dragons("black", "S02E08").includes("Vermax"));
  assert.ok(!dragons("black", "S03E01").includes("Vermax"));
  assert.ok(!names("triarchy", "S03E01").includes("Sharako Lohar"));
  assert.ok(names("green", "S03E01").includes("Otto Hightower"));
  assert.ok(
    !names("green", "S03E02").some((n) =>
      ["Otto Hightower", "Green Council"].includes(n),
    ),
  );
});

test("occupation is independent of allegiance and traditional ownership", () => {
  const control = (place, at) => json("m", "control", place, "--at", at).data;
  const castle = "Rook's Rest";
  assert.equal(control(castle, "S02E03").side, "black");
  assert.equal(control(castle, "S02E04").side, "green");
  assert.equal(control(castle, "S02E04").traditionalHouse, "Staunton");
  assert.equal(
    json("f", "allegiance", "Staunton", "--at", "S02E04").data.side,
    "black",
  );
  assert.equal(control(castle, "S03E04").side, "Unknown");
  assert.equal(control(castle, "S03E07").side, "Unknown");
  assert.equal(control("Oldtown", "S02E01").holder, "House Hightower");
  assert.equal(control("Duskendale", "S02E03").side, "black");
  assert.equal(control("Duskendale", "S02E04").side, "green");
  assert.equal(
    json("f", "allegiance", "Darklyn", "--at", "S02E04").data.side,
    "green",
  );
  assert.ok(
    json("f", "territories", "green", "--at", "S02E04").data.some(
      (r) => r.name === castle,
    ),
  );
});

test("a battlefield victory alone does not put an undefended castle on the holdings map", () => {
  for (const side of ["green", "black"])
    assert.ok(
      !json("f", "territories", side, "--at", "S03E07").data.some(
        (p) => p.name === "Rook's Rest",
      ),
    );
});

test("episode-specific battle lists include named participants without inferring a rider's mount", () => {
  const rows = (b, type, side) =>
    json("mil", "participants", b, "--type", type, "--faction", side)
      .data.map((r) => r.name)
      .sort();
  assert.deepEqual(rows("Burning Mill", "character", "green"), [
    "Aeron Bracken",
    "Amos Bracken",
  ]);
  assert.deepEqual(rows("Burning Mill", "character", "black"), [
    "Davos Blackwood",
    "Samwell Blackwood",
  ]);
  assert.ok(
    rows("Bloodstone", "character", "Velaryon alliance").includes(
      "Vaemond Velaryon",
    ),
  );
  assert.deepEqual(rows("Fishfeed", "dragon", "black"), ["Caraxes"]);
  assert.deepEqual(rows("King's Landing", "dragon", "black"), [
    "Caraxes",
    "Silverwing",
    "Syrax",
    "Vermithor",
  ]);
  assert.ok(rows("King's Landing", "character", "black").includes("Ulf White"));
  assert.ok(
    rows("First Battle of Tumbleton", "character", "green").includes(
      "Daeron Targaryen",
    ),
  );
  assert.deepEqual(rows("First Battle of Tumbleton", "dragon", "green"), []);
  assert.ok(
    rows("First Battle of Tumbleton", "character", "black").includes(
      "Hugh Hammer",
    ),
  );
  assert.ok(rows("Butcher's Ball", "house", "green").includes("House Cole"));
  for (const b of battles)
    for (const f of b.forces) {
      const names = [...f.leaders, ...f.others, ...f.dragons, ...f.houses];
      assert.equal(names.length, new Set(names).size, b.name);
    }
});
