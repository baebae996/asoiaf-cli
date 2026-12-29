import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Catalog } from "../dist/core/catalog.js";
import { service } from "../dist/institution/appointments.js";
import { records } from "../dist/institution/service.js";
import { episodeEnd } from "../dist/core/episode.js";
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
function invoke(...args) {
  return spawnSync(
    process.execPath,
    [cli, ...args, "--format", "json", "--source"],
    { encoding: "utf8" },
  );
}
function query(...args) {
  const p = invoke(...args);
  assert.equal(p.status, 0, p.stderr);
  return JSON.parse(p.stdout);
}
const data = (...args) => query(...args).data;
test("AC and disclosure windows are independent", () => {
  assert.equal(data("t", "info", "Great Council").year, 101);
  assert.equal(
    data("t", "list", "--from", "101", "--to", "101", "--at", "S01E01").length,
    1,
  );
  assert.equal(
    data("t", "list", "--season", "2", "--type", "military", "--at", "S02E04")
      .length,
    4,
  );
  assert.equal(
    data("c", "timeline", "Jaehaerys I", "--type", "appearance")[0].year,
    101,
  );
  assert.doesNotMatch(
    JSON.stringify(query("t", "list", "--at", "S02E03")),
    /Rook|Gullet/,
  );
  assert.equal(data("t", "info", "Gullet", "--at", "S02").event, "Unknown");
  assert.equal(
    data("t", "jumps", "--character", "Rhaenyra", "--at", "S01E06").at(-1)
      .after,
    "~29",
  );
});
test("P1 has no roster and unsupported queries fail clearly", () => {
  assert.equal(data("i", "info", "Citadel").coverage, "introduction");
  assert.equal(data("i", "list", "--type", "organization").length, 8);
  for (const args of [
    ["i", "members", "Citadel"],
    ["t", "list", "--canon", "book"],
    ["i", "holders", "Hand", "--at", "S03", "--season", "3"],
    ["c", "titles", "Cole", "--at", "S02E09"],
    ["t", "list", "--from", "120", "--to", "100"],
  ])
    assert.notEqual(invoke(...args).status, 0);
});
test("Cole has two offices, two memberships and one honor across all views", () => {
  const at = ["--at", "S03E01"];
  const p = data("character", "titles", "Criston", ...at);
  assert.deepEqual(p.titles, ["Ser"]);
  assert.deepEqual(p.memberships.sort(), ["Kingsguard", "Small Council"]);
  assert.deepEqual(
    p.offices.map((x) => x.office),
    ["Lord Commander of the Kingsguard", "Hand of the King"],
  );
  for (const { office } of p.offices) {
    assert.equal(data("i", "holders", office, ...at)[0].holder, p.name);
    assert.deepEqual(
      data("c", "list", "--title", office, "--faction", "greens", ...at).map(
        (x) => x.name,
      ),
      [p.name],
    );
  }
  assert.deepEqual(
    data("i", "members", "Small Council", "--faction", "greens", ...at).find(
      (x) => x.name === p.name,
    ).roles,
    p.offices.map((x) => x.office),
  );
  assert.doesNotMatch(
    JSON.stringify(
      query(
        "c",
        "titles",
        "Criston",
        "--history",
        "--at",
        "S02E01",
        "--detail",
        "detailed",
      ),
    ),
    /S03|Hand/,
  );
});
test("separate terms, intended recall, acting service, vacancy and unknown", () => {
  const history = data(
    "i",
    "holders",
    "Hand",
    "--history",
    "--at",
    "S02E06",
  ).filter((r) => r.holder === "Otto Hightower");
  assert.deepEqual(
    history.map((r) => r.status),
    ["appointed", "appointed", "nominated"],
  );
  assert.equal(
    data("i", "holders", "Hand", "--faction", "greens", "--at", "S02E06")[0]
      .holder,
    "Criston Cole",
  );
  assert.ok(
    data("i", "holders", "Hand", "--at", "S03E04").some(
      (r) => r.status === "acting",
    ),
  );
  assert.equal(
    data("i", "holders", "Hand", "--at", "S03E06", "--faction", "greens")[0]
      .holder,
    "Vacant",
  );
  assert.equal(
    data("i", "holders", "Hand", "--at", "S03", "--faction", "greens")[0]
      .holder,
    "Unknown",
  );
  assert.equal(
    data("c", "titles", "Criston", "--season", "3").offices.length,
    2,
  );
  assert.equal(
    data("c", "titles", "Criston", "--at", "S03").offices,
    "Unknown",
  );
});
test("all terms resolve and no snapshot includes future evidence or proposals", () => {
  const db = new Catalog("show", "legal");
  for (const r of service) {
    if (r.status !== "vacant")
      assert.ok(
        db.people.some((p) => p.name === r.person),
        r.person,
      );
    assert.ok(episodeEnd(r.first) <= episodeEnd(r.through));
  }
  for (let s = 1; s <= 3; s++)
    for (let i = 1; i <= (s === 1 ? 10 : 8); i++) {
      const at = "S0" + s + "E" + String(i).padStart(2, "0");
      for (const r of records({ at })) {
        assert.ok(r.first <= at && r.through >= at);
        assert.notEqual(r.status, "nominated");
        assert.ok(!r.released || r.released <= at);
      }
    }
});
test("off-screen wedding is an interval, never a fabricated date", () => {
  const wedding = data("t", "info", "Alicent wedding");
  assert.equal(wedding.year, "Unknown");
  assert.equal(wedding.interval, "S01E02–S01E03");
  assert.ok(
    !data("t", "list", "--type", "family", "--at", "S01E02").some(
      (e) => e.interval,
    ),
  );
  assert.ok(
    !data("t", "list", "--from", "115", "--to", "115").some((e) => e.interval),
  );
});
test("dated appointments and guard membership use the earliest supported episode", () => {
  const titles = (name, at) => data("c", "titles", name, "--at", at);
  assert.equal(titles("Criston", "S01E01").memberships, "Unknown");
  assert.deepEqual(titles("Criston", "S01E02").memberships, ["Kingsguard"]);
  for (const [role, old, next] of [
    ["Grand Maester", "Mellos", "Orwyle"],
    ["Master of Laws", "Unknown", "Jasper Wylde"],
  ]) {
    assert.equal(data("i", "holders", role, "--at", "S01E05")[0].holder, old);
    const r = data("i", "holders", role, "--at", "S01E06")[0];
    assert.equal(r.holder, next);
    assert.equal(r.faction, "Unknown");
  }
  assert.equal(titles("Steffon", "S01E10").offices, "Unknown");
  assert.deepEqual(titles("Steffon", "S02E01").memberships.sort(), [
    "Queensguard",
    "Small Council",
  ]);
  assert.equal(titles("Steffon", "S02E06").memberships, "Unknown");
  assert.equal(titles("Jasper", "S03E02").offices, "Unknown");
  assert.match(
    query(
      "c",
      "timeline",
      "Otto",
      "--type",
      "office",
      "--at",
      "S02E06",
    ).sources.join(),
    /Smallfolk_\(episode\)|Smallfolk_%28episode%29/,
  );
});
test("changing court and joining a council are distinct from appointment", () => {
  for (const [at, side] of [
    ["S03E01", "green"],
    ["S03E02", "black"],
    ["S03E04", "black"],
  ]) {
    const r = data("i", "holders", "Grand Maester", "--at", at)[0];
    assert.equal(r.holder, "Orwyle");
    assert.equal(r.faction.toLowerCase(), side + "s");
    assert.equal(data("f", "allegiance", "Orwyle", "--at", at).side, side);
    assert.equal(
      data("i", "members", "Black Council", "--at", at).some(
        (x) => x.name === "Orwyle",
      ),
      at === "S03E04",
    );
  }
  assert.match(
    data("c", "timeline", "Orwyle", "--type", "office").at(-1).event,
    /Continued/,
  );
  assert.equal(
    data(
      "i",
      "holders",
      "Master of Coin",
      "--at",
      "S03E03",
      "--faction",
      "black",
    )[0].holder,
    "Unknown",
  );
  assert.equal(
    data(
      "i",
      "holders",
      "Master of Coin",
      "--at",
      "S03E04",
      "--faction",
      "black",
    )[0].holder,
    "Torrhen Manderly",
  );
});
test("council aliases filter the same people through both entry points", () => {
  for (const name of [
    "Black Council",
    "Green Council",
    "Small Council",
    "Queensguard",
    "Kingsguard",
  ]) {
    const at = ["--at", "S02E03"];
    const names = (rows) => rows.map((x) => x.name).sort();
    assert.deepEqual(
      names(data("c", "list", "--title", name, ...at)),
      names(data("i", "members", name, ...at)),
    );
  }
  assert.notEqual(
    invoke("c", "list", "--title", "Black Council", "--faction", "greens")
      .status,
    0,
  );
  assert.deepEqual(
    data("c", "list", "--title", "Queen", "--at", "S02E03").map((x) => x.name),
    ["Rhaenyra Targaryen"],
  );
});
test("paired offices support generic and court-specific searches", () => {
  for (const [office, side, at, person] of [
    ["Hand", "green", "S02E06", "Criston Cole"],
    ["Hand", "black", "S02E06", "Corlys Velaryon"],
    ["Lord Commander", "black", "S02E01", "Steffon Darklyn"],
    ["Lord Commander", "green", "S02E01", "Criston Cole"],
    ["Master of Whisperers", "black", "S03E03", "Mysaria"],
    ["Master of Whisperers", "green", "S02E03", "Larys Strong"],
  ]) {
    const flags = ["--at", at, "--faction", side];
    assert.deepEqual(
      data("i", "holders", office, ...flags).map((x) => x.holder),
      [person],
    );
    assert.deepEqual(
      data("c", "list", "--title", office, ...flags).map((x) => x.name),
      [person],
    );
  }
  assert.equal(
    data(
      "i",
      "holders",
      "Hand of the King",
      "--at",
      "S03E01",
      "--faction",
      "black",
    )[0].holder,
    "Unknown",
  );
  assert.match(
    data("i", "members", "Black Council", "--at", "S03E04").find(
      (r) => r.name === "Alyn of Hull",
    ).roles[0],
    /^Acting/,
  );
});
test("jumps span adjacent episodes and share age evidence without inventing births", () => {
  const jumps = data("t", "jumps", "--season", "1", "--character", "Rhaenyra");
  assert.equal(jumps.length, 10);
  assert.deepEqual(
    jumps.slice(4, 8).map((r) => r.elapsed),
    ["days to weeks", "10 years", "days to weeks", "6 years"],
  );
  for (const [i, row] of jumps.entries()) {
    if (i) {
      assert.equal(jumps[i - 1].after, row.before);
      assert.equal(jumps[i - 1].to, row.from);
    }
    assert.equal(
      row.after,
      "~" + data("c", "age", "Rhaenyra", "--at", row.to).age,
    );
  }
  const cross = data("t", "jumps", "--season", "2", "--at", "S02E01");
  assert.deepEqual(cross, [
    { from: "S01E10", to: "S02E01", elapsed: "~8 days" },
  ]);
  for (const p of ["Baela", "Daeron"]) {
    assert.equal(data("c", "age", p, "--at", "S01E05").ageStatus, "unknown");
    assert.equal(
      data("t", "jumps", "--character", p, "--at", "S01E06").at(-1).before,
      "Unknown",
    );
  }
});
test("all 26 episode snapshots agree with character and faction evidence", async () => {
  const { affiliation } = await import("../dist/faction/allegiance.js");
  const { profileTitles } = await import("../dist/institution/honors.js");
  const db = new Catalog("show", "legal");
  for (let s = 1; s <= 3; s++)
    for (let i = 1; i <= (s === 1 ? 10 : 8); i++) {
      const at = "S0" + s + "E" + String(i).padStart(2, "0");
      const seats = new Set();
      for (const r of records({ at })) {
        if (r.status === "vacant") continue;
        const p = db.people.find((x) => x.name === r.person);
        if (r.side !== "Unknown")
          assert.equal(
            affiliation(p.name, { at }, p.faction) + "s",
            r.side.toLowerCase(),
            at + " " + p.name,
          );
        if (r.group) continue;
        const label = (r.status === "acting" ? "Acting " : "") + r.role;
        assert.ok(profileTitles(p).includes(label), at + " " + label);
        const seat = r.side + " " + label;
        assert.ok(!seats.has(seat), at + " duplicate " + seat);
        seats.add(seat);
      }
    }
  assert.deepEqual(data("c", "info", "Alyn of Hull").titles, [
    "Acting Hand of the Queen",
  ]);
  assert.ok(
    data("c", "info", "Torrhen Manderly").titles.includes("Master of Coin"),
  );
  assert.ok(
    data("c", "list", "--title", "Ser").some((p) => p.name === "Criston Cole"),
  );
});
