import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
const guide = readFileSync(
  new URL("../skills/asoiaf/references/episodes.md", import.meta.url),
  "utf8",
);
const query = new Map();
for (const [, question, command] of guide.matchAll(
  /^\| ([^|]+?) \| `hotd (ep [^`]+)` \|$/gm,
)) {
  const args = Array.from(
    command.matchAll(/"([^"]+)"|(\S+)/g),
    (m) => m[1] ?? m[2],
  );
  query.set(
    question,
    JSON.parse(
      execFileSync(process.execPath, [cli, ...args, "--format", "json"], {
        encoding: "utf8",
      }),
    ),
  );
}
test("episode guide commands run against the installed catalog", () => {
  assert.equal(query.size, 10);
  for (const [q, result] of query)
    assert.ok(
      Array.isArray(result.data) ? result.data.length : result.data.title,
      q,
    );
  assert.equal(query.get("第二季目录").data.length, 8);
  assert.equal(query.get("第六集跨了几年").data.sincePrevious, "10 years");
  assert.ok(
    query
      .get("截至第二季第三集的绿党前情")
      .data.every((e) => e.episode <= "S02E03"),
  );
});
test("follow-ups keep the same ceiling, distinguish visions and trace an oath back to its original scene", () => {
  assert.equal(query.get("韦赛里斯一世上次实际登场").data[0].episode, "S01E08");
  const all = query.get("那算上幻象呢").data;
  assert.deepEqual(
    all.map((r) => r.episode),
    ["S02E06", "S01E08"],
  );
  assert.deepEqual(all[0].types, ["vision"]);
  const oath = query.get("风息堡提到的效忠誓言");
  assert.equal(oath.data[0].eventEpisode, "S01E01");
  assert.equal(oath.data[0].episode, "S01E10");
  assert.ok(oath.sources.length >= 2);
  assert.equal(query.get("这一集谁接任首相").data[0].after, "Criston Cole");
});
