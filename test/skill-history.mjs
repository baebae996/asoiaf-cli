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
