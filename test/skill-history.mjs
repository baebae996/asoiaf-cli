import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const guide = readFileSync(
  new URL(
    "../skills/asoiaf/references/history-and-offices.md",
    import.meta.url,
  ),
  "utf8",
);
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
function query(...args) {
  return JSON.parse(
    execFileSync(process.execPath, [cli, ...args, "--format", "json"], {
      encoding: "utf8",
    }),
  ).data;
}
// Exercise the lookup keys shipped in the guide against the built catalog.
// Natural-language selection still needs the conversations in skill-acceptance.md.
const terms = new Map();
for (const line of guide.split("\n").filter((line) => line.startsWith("| "))) {
  const [, zh, key] = line.split("|").map((v) => v.trim());
  if (!/[\u4e00-\u9fff]/.test(zh) || zh === "中文说法") continue;
  for (const term of zh.split("、")) terms.set(term, key);
}
test("Chinese office terms resolve to their documented holders", () => {
  for (const [label, when, expected] of [
    ["首相", "S02E03", "Criston Cole"],
    ["御林铁卫总司令", "S02E01", "Criston Cole"],
    ["女王铁卫队长", "S02E01", "Steffon Darklyn"],
    ["国王之手", "S02E01", "Otto Hightower"],
    ["女王之手", "S02E06", "Corlys Velaryon"],
    ["摄政亲王", "S02E05", "Aemond Targaryen"],
    ["财政大臣", "S02E01", "Tyland Lannister"],
    ["律法大臣", "S01E06", "Jasper Wylde"],
    ["海政大臣", "S01E03", "Tyland Lannister"],
    ["情报总管", "S03E04", "Mysaria"],
    ["大學士", "S01E06", "Orwyle"],
    ["铁卫总司令", "S02E01", "Steffon Darklyn"],
  ]) {
    const key = terms.get(label);
    assert.ok(key, label);
    assert.ok(
      query("institution", "holders", key, "--at", when).some(
        (r) => r.holder === expected,
      ),
      label,
    );
  }
  assert.deepEqual(
    query(
      "institution",
      "holders",
      terms.get("金袍子司令"),
      "--history",
      "--at",
      "S01E06",
    ).map((r) => r.holder),
    ["Daemon Targaryen", "Harwin Strong"],
  );
});

// Replay the literal commands the Skill recommends, without a shell.
function replay(section) {
  const body = guide.split("## " + section + "\n")[1]?.split("\n## ")[0];
  const commands = body?.match(/```sh\n([\s\S]*?)\n```/)?.[1];
  assert.ok(commands, section);
  return commands.split("\n").map((line) => {
    const [bin, ...args] = line
      .match(/"[^"]*"|\S+/g)
      .map((s) => s.replace(/^"|"$/g, ""));
    assert.equal(bin, "hotd");
    assert.deepEqual(args.splice(-2), ["--format", "json"]);
    return { args, data: query(...args) };
  });
}
test("那黑党呢 → 他还在议会吗 keeps the date, changes court and preserves missing evidence", () => {
  const turns = replay("Follow-ups and rival courts");
  for (const { args } of turns)
    assert.equal(args[args.indexOf("--at") + 1], "S02E03");
  const [guard, hand, otherGuard, otherHand, council] = turns.map(
    (x) => x.data,
  );
  assert.equal(guard[0].holder, "Criston Cole");
  assert.equal(hand[0].holder, guard[0].holder);
  assert.equal(otherGuard[0].holder, "Steffon Darklyn");
  assert.equal(otherGuard[0].office, "Lord Commander of the Queensguard");
  assert.equal(otherHand[0].status, "unknown");
  assert.ok(council.some((p) => p.name === otherGuard[0].holder));
  assert.ok(!council.some((p) => p.name === guard[0].holder));
});
test("代理 and 兼任 require different evidence", () => {
  const result = query(
    "institution",
    "holders",
    terms.get("首相"),
    "--at",
    "S03E04",
    "--faction",
    "blacks",
  );
  assert.deepEqual(
    result.map((r) => [r.holder, r.status]),
    [
      ["Corlys Velaryon", "appointed"],
      ["Alyn of Hull", "acting"],
    ],
  );
  const { offices } = query("character", "titles", "Orwyle", "--season", "3");
  assert.equal(new Set(offices.map((r) => r.office)).size, 1);
  assert.equal(offices[1].continuation, true);
});
test("第三季期间 → 季末还兼着吗 uses a common episode and explicit end evidence", () => {
  const [season, episode, finale, bounded] = replay("Season versus finale");
  assert.ok(season.args.includes("--season"));
  assert.equal(season.args[season.args.indexOf("--season") + 1], "3");
  assert.equal(episode.args[episode.args.indexOf("--at") + 1], "S03E01");
  assert.equal(season.data.offices.length, 2);
  assert.deepEqual(episode.data.offices, season.data.offices);
  for (const row of [finale, bounded])
    assert.equal(row.args[row.args.indexOf("--at") + 1], "S03");
  assert.equal(finale.data.offices, "Unknown");
  assert.deepEqual(
    bounded.data.offices.map((r) => r.left),
    ["S03E06", "S03E06"],
  );
  assert.ok(
    query(
      "c",
      "titles",
      "Criston",
      "--history",
      "--at",
      "S03E05",
    ).offices.every((r) => !("left" in r)),
  );
  assert.equal(
    query("i", "holders", "Hand", "--faction", "greens", "--at", "S03E06")[0]
      .status,
    "vacant",
  );
  assert.equal(
    query("i", "holders", "Hand", "--faction", "greens", "--at", "S03")[0]
      .status,
    "unknown",
  );
});
