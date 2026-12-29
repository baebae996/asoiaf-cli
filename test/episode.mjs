import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
const query = (...args) =>
  JSON.parse(
    execFileSync(process.execPath, [cli, "ep", ...args, "--format", "json"], {
      encoding: "utf8",
    }),
  );
const fails = (...args) =>
  assert.notEqual(
    spawnSync(process.execPath, [cli, "episode", ...args]).status,
    0,
  );
test("episode directory has 26 distinct credits and keeps synopses opt-in", () => {
  const all = query("list").data;
  assert.equal(new Set(all.map((e) => e.episode)).size, 26);
  assert.ok(all.every((e) => !e.summary && e.minutes > 0 && e.airdate));
  const details = query("list", "--detail", "detailed").data;
  assert.ok(
    details.every((e) => e.writers.length && e.directors.length && e.summary),
  );
  assert.equal(
    query("list", "--season", "3", "--limit", "2", "--source").sources.length,
    2,
  );
  assert.equal(query("s01e06").data.sincePrevious, "10 years");
  assert.equal(query("info", "S03E08").data.sincePrevious, "Unknown");
  fails("info", "S02");
  fails("list", "--canon", "book");
});
import { scenes, evidence } from "../dist/episode/indexed.js";
import { metadata } from "../dist/episode/metadata.js";
import { Catalog } from "../dist/core/catalog.js";
import { places } from "../dist/map/places.js";
test("scene index uses covered episodes, credited characters and known locations", () => {
  const db = new Catalog("show", "legal");
  assert.deepEqual(
    [...new Set(scenes.map((r) => r.episode))],
    metadata.map((e) => e.episode),
  );
  for (const row of scenes) {
    assert.ok(
      row.location === "Unknown" || places.some((p) => p.name === row.location),
      row.location,
    );
    for (const id of row.people)
      assert.ok(db.byId(id).episodes.includes(row.episode), id);
    assert.ok(evidence(row).every((u) => u.startsWith("https://")));
  }
});
test("recaps bound sources and participants, accept cross-season ranges and reject conflicting scopes", () => {
  const span = query("recap", "--from", "s01e10", "--to", "S02E01", "--source");
  assert.deepEqual(
    [...new Set(span.data.map((e) => e.episode))],
    ["S01E10", "S02E01"],
  );
  assert.equal(span.sources.length, 2);
  assert.ok(
    query("recap", "--at", "S01E01").data.every((e) => e.episode === "S01E01"),
  );
  const d = query(
    "recap",
    "S02",
    "--character",
    "Daemon",
    "--detail",
    "detailed",
  );
  assert.ok(
    d.data.length >= 8 &&
      d.data.every((e) => e.people.includes("Daemon Targaryen")),
  );
  assert.ok(query("recap", "S03", "--house", "Hightower").data.length);
  assert.equal(query("recap", "S01E01", "--faction", "greens").data.length, 0);
  fails("recap");
  fails("recap", "S01", "--at", "S01");
  fails("recap", "--from", "S01E03");
  fails("recap", "S02", "--house", "Hightower", "--character", "Otto");
});
