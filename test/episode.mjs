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
test("search distinguishes the scene from its later mention and never links forward", () => {
  const first = query("search", "oath of fealty", "--at", "S01E01", "--source");
  assert.deepEqual(
    first.data.map((r) => r.episode),
    ["S01E01"],
  );
  assert.ok(!JSON.stringify(first).includes("S01E10"));
  const later = query(
    "search",
    "oath",
    "--match",
    "mention",
    "--location",
    "Storm's End",
    "--at",
    "S01E10",
    "--source",
  );
  assert.equal(later.data[0].eventEpisode, "S01E01");
  assert.equal(later.data[0].episode, "S01E10");
  assert.ok(later.sources.length >= 2);
  assert.equal(
    query(
      "search",
      "claim Vaghar",
      "--character",
      "Aemond",
      "--season",
      "1",
      "--type",
      "dragon",
    ).data[0].episode,
    "S01E07",
  );
  assert.equal(
    query("search", "oath", "--match", "mention", "--at", "S01E09").data.length,
    0,
  );
  assert.equal(
    query(
      "search",
      "Hand of the King",
      "--character",
      "Criston",
      "--limit",
      "1",
    ).data[0].episode,
    "S02E02",
  );
});
test("previous distinguishes visions, the prologue and narration, excludes the current episode and flags gaps", () => {
  const v = (...rest) =>
    query("previous", "Viserys I", "--at", "S02E07", ...rest);
  assert.equal(v().data[0].episode, "S01E08");
  assert.equal(v("--type", "vision").data[0].episode, "S02E06");
  assert.deepEqual(
    v("--type", "all", "--limit", "2").data.map((r) => r.episode),
    ["S02E06", "S01E08"],
  );
  assert.equal(v("--type", "flashback").data[0].episode, "S01E01");
  assert.equal(
    query("previous", "Rhaenyra", "--type", "voice", "--at", "S01E02").data[0]
      .episode,
    "S01E01",
  );
  assert.match(query("previous", "Otto", "--at", "S03E01").notes[0], /Unknown/);
  assert.equal(query("previous", "Daemon", "--at", "S01E01").data.length, 0);
  fails("previous", "Daemon");
  fails("previous", "Daemon", "--at", "S02");
});
test("threads expand related scenes but never beyond an episode or season", () => {
  const rows = query(
    "storylines",
    "S02",
    "--location",
    "Harrenhal",
    "--detail",
    "detailed",
  ).data;
  const h = rows.find((r) => r.storyline === "Daemon at Harrenhal");
  assert.ok(h.episodes.includes("S02E03") && h.episodes.includes("S02E08"));
  assert.ok(
    rows.every((r) => r.events.every((e) => e.episode.startsWith("S02"))),
  );
  const one = query(
    "storylines",
    "S02E03",
    "--character",
    "Daemon",
    "--source",
  );
  assert.ok(
    one.data.length && one.data.every((r) => r.episodes.join() === "S02E03"),
  );
  assert.equal(one.sources.length, 1);
  fails(
    "storylines",
    "S02",
    "--location",
    "Harrenhal",
    "--character",
    "Daemon",
  );
});
test("changes retain both sides of a handover, exclude proposals and distinguish unknown control", () => {
  const office = query(
    "changes",
    "S02",
    "--type",
    "office",
    "--character",
    "Criston",
  ).data;
  assert.equal(office.length, 1);
  assert.equal(office[0].before, "Otto Hightower");
  assert.equal(office[0].after, "Criston Cole");
  assert.ok(
    !query("changes", "S02E06", "--type", "office").data.some(
      (r) => r.after === "Otto Hightower",
    ),
  );
  assert.ok(
    !query("changes", "S03E04", "--type", "territory").data.some(
      (r) => r.entity === "Harrenhal",
    ),
  );
  assert.ok(
    !query("changes", "S03E01", "--type", "military").data.some((r) =>
      r.entity.includes("Gullet"),
    ),
  );
  assert.equal(
    query("changes", "S01E07", "--type", "dragon").data[0].after,
    "Aemond Targaryen",
  );
  assert.ok(
    query("changes", "S02E04", "--type", "territory", "--faction", "greens")
      .data.length >= 2,
  );
  assert.ok(
    query("changes", "S03", "--type", "allegiance").data.some(
      (r) => r.entity === "Ulf White" && r.after === "green",
    ),
  );
});
test("short summaries retain key events, and short keyword matches exclude unrelated fuzzy hits", () => {
  for (const { episode } of metadata)
    assert.equal(
      scenes.filter((s) => s.episode === episode && s.highlight).length,
      2,
      episode,
    );
  assert.ok(
    query("recap", "S01").data.some((r) => r.event.includes("named heir")),
  );
  const matches = query("search", "oath").data;
  assert.equal(matches[0].episode, "S01E01");
  assert.ok(matches.every((r) => /fealty|allegiance|oath/i.test(r.event)));
});
test("event dates do not default to episode years and a reported occupation can precede its town scenes", () => {
  const council = query("search", "great council", "--detail", "detailed")
    .data[0];
  assert.equal(council.episode, "S01E01");
  assert.equal(council.yearAC, 101);
  const reported = query(
    "search",
    "occupation of Tumbleton",
    "--at",
    "S03E03",
    "--detail",
    "detailed",
  );
  assert.deepEqual(
    reported.data.map((r) => [r.episode, r.yearAC, r.location]),
    [["S03E03", "Unknown", "King's Landing"]],
  );
  const capture = query(
    "changes",
    "S03E03",
    "--type",
    "territory",
    "--character",
    "Ormund",
    "--source",
  );
  assert.equal(capture.data[0].before, "Unknown");
  assert.equal(capture.data[0].entity, "Tumbleton");
  assert.ok(!JSON.stringify(capture).includes("episode-4"));
  assert.equal(
    query("changes", "S02E01", "--type", "territory").data.length,
    0,
  );
});
test("indexed scenes are unique and ordered by episode", () => {
  const keys = scenes.map((s) => s.episode + " " + s.event);
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual(
    scenes.map((s) => s.episode),
    scenes.map((s) => s.episode).sort(),
  );
});
