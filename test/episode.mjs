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
