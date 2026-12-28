import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
function invoke(...args) {
  return spawnSync(process.execPath, [cli, ...args], {
    encoding: "utf8",
    timeout: 5000,
  });
}
function run(...args) {
  const p = invoke(...args);
  assert.equal(p.status, 0, p.stderr);
  return p.stdout.trim();
}
function json(...args) {
  return JSON.parse(run(...args, "--format", "json"));
}
const cases = [
  [
    [
      "character",
      "list",
      "--faction",
      "black",
      "--gender",
      "female",
      "--rider",
    ],
    ["Rhaenyra", "Baela"],
  ],
  [["character", "aliases", "Daemon"], ["Rogue Prince"]],
  [["character", "dragon", "Daeron"], ["Tessarion"]],
  [
    ["character", "titles", "Daemon", "--history"],
    ["Commander", "Prince"],
  ],
  [
    [
      "character",
      "timeline",
      "Viserys I Targaryen",
      "--from",
      "100",
      "--to",
      "110",
    ],
    ["Great Council"],
  ],
  [
    ["character", "family", "Viserys I Targaryen", "--type", "children"],
    ["Rhaenyra", "Daeron"],
  ],
  [
    [
      "character",
      "ancestors",
      "Rhaenyra",
      "--line",
      "maternal",
      "--depth",
      "3",
    ],
    ["Aemma", "Daella"],
  ],
  [
    ["character", "descendants", "Jaehaerys I Targaryen", "--depth", "2"],
    ["Daemon", "Viserys I"],
  ],
  [
    [
      "character",
      "tree",
      "Viserys I Targaryen",
      "--direction",
      "down",
      "--depth",
      "1",
    ],
    ["Aemma", "Alicent", "Daeron"],
  ],
  [
    ["house", "info", "Hightower"],
    ["Oldtown", "Tyrell"],
  ],
  [
    ["house", "list", "--region", "Reach"],
    ["Hightower", "Tyrell"],
  ],
  [
    ["house", "members", "Targaryen", "--rider"],
    ["Caraxes", "Syrax"],
  ],
  [
    ["house", "heads", "Hightower", "--history"],
    ["Ormund", "Hobert"],
  ],
  [["house", "branches", "Stark"], ["Karstark"]],
  [
    ["house", "vassals", "Tyrell", "--recursive"],
    ["Hightower", "Beesbury"],
  ],
  [
    ["house", "liege", "Hightower", "--recursive"],
    ["Tyrell", "Iron Throne"],
  ],
  [["house", "lands", "Hightower", "--type", "city"], ["Oldtown"]],
  [
    ["house", "dragons", "Velaryon"],
    ["Seasmoke", "Laena"],
  ],
  [
    ["dragon", "info", "Vhagar", "--detail", "detailed", "--source"],
    ["90 m", "Largest living"],
  ],
  [["dragon", "list", "--rider", "Daemon"], ["Caraxes"]],
  [
    ["dragon", "riders", "Vhagar", "--history"],
    ["Visenya", "Laena", "Aemond"],
  ],
  [
    ["dragon", "compare", "Vhagar", "Caraxes", "Meleys"],
    ["Largest living", "Caraxes", "Red and notably swift"],
  ],
  [
    ["house", "succession", "Velaryon", "--limit", "1"],
    ["Lucerys", "Driftmark"],
  ],
  [
    ["house", "history", "Targaryen", "--from", "101", "--to", "110"],
    ["Great Council"],
  ],
  [
    [
      "house",
      "tree",
      "Targaryen",
      "--root",
      "Jaehaerys I Targaryen",
      "--depth",
      "3",
      "--riders",
    ],
    ["Caraxes", "Daemon"],
  ],
  [
    ["relation", "Ormund Hightower", "Daeron Targaryen", "--type", "blood"],
    ["first cousin once removed", "Otto Hightower"],
  ],
  [
    ["character", "relation", "Daemon", "Rhaenyra", "--all"],
    ["uncle", "spouse"],
  ],
  [
    ["house", "relation", "Hightower", "Tyrell", "--type", "feudal"],
    ["sworn to"],
  ],
];
for (const [args, expected] of cases)
  test(args.join(" "), () => {
    const stdout = run(...args);
    for (const text of expected) assert.ok(stdout.includes(text), stdout);
  });
test("aliases, fuzzy lookup and ambiguous names", () => {
  assert.deepEqual(
    json("Ormund Hightouwer"),
    json("c", "info", "Ormund Hightower"),
  );
  assert.deepEqual(json("Vhagar"), json("d", "Vhagar"));
  assert.deepEqual(json("House Hightower"), json("h", "Hightower"));
  const ambiguous = invoke("Viserys");
  assert.notEqual(ambiguous.status, 0);
  assert.match(ambiguous.stderr, /Viserys II/);
  assert.notEqual(invoke("Aegon", "--series", "got").status, 0);
});
test("lineages, source canon and missing data stay distinct", () => {
  const rows = json(
    "character",
    "family",
    "Jace",
    "--type",
    "parents",
    "--lineage",
    "both",
    "--canon",
    "both",
  );
  assert.equal(rows.length, 4);
  assert.equal(rows[0].data[0].name, "Laenor Velaryon");
  assert.equal(rows[1].data[0].name, "Harwin Strong");
  assert.ok(rows[3].data.every((x) => x.relation !== "father"));
  assert.doesNotMatch(
    run("Vhagar", "--canon", "book", "--detail", "detailed"),
    /VFX/,
  );
  assert.doesNotMatch(run("Daemon", "--canon", "book"), /Matt Smith/);
  assert.doesNotMatch(run("Ormund", "--format", "json"), /death|died|killed/i);
});
test("do not infer blood through a spouse", () => {
  assert.deepEqual(
    json("relation", "Otto", "Viserys I Targaryen", "--type", "blood").data,
    [],
  );
  const result = json("relation", "Daemon", "Rhaenyra", "--all");
  assert.ok(
    result.data.some(
      (r) => r.relationship === "uncle" && r.reverse === "niece",
    ),
  );
  assert.equal(
    new Set(result.edges.map((e) => JSON.stringify(e))).size,
    result.edges.length,
  );
});
test("tree exports and depth bounds", () => {
  const args = [
    "character",
    "tree",
    "Rhaenyra",
    "--direction",
    "up",
    "--depth",
    "1",
    "--no-siblings",
    "--no-spouses",
  ];
  assert.equal(json(...args).edges.length, 2);
  assert.match(run(...args, "--format", "mermaid"), /^flowchart TD/);
  assert.match(run(...args, "--format", "svg"), /^<svg.*<\/svg>$/s);
  assert.notEqual(invoke(...args, "--depth", "-1").status, 0);
  assert.notEqual(
    invoke("house", "info", "Stark", "--format", "svg").status,
    0,
  );
});
test("table output and filters", () => {
  assert.match(run("dragon", "list", "--format", "markdown"), /\| name \|/);
  assert.equal(
    json("character", "list", "--episode", "S01E01", "--limit", "1").data
      .length,
    1,
  );
  assert.match(run("Daemon", "--source"), /gameofthrones.fandom.com/);
  assert.notEqual(invoke("dragon", "compare", "Vhagar", "Vhagar").status, 0);
});

test("canon-specific branches retain the correct generation", () => {
  for (const [a, b, show, book] of [
    ["Vaemond", "Corlys", "brother", "nephew"],
    ["Oscar Tully", "Grover", "grandson", "great-grandson"],
    ["Ormund", "Otto", "nephew", "nephew"],
  ]) {
    const rows = json("relation", a, b, "--canon", "both", "--type", "blood");
    assert.deepEqual(
      rows.map((r) => r.data[0].relationship),
      [show, book],
    );
  }
  assert.match(
    run("house", "succession", "Velaryon", "--canon", "book"),
    /Nephew/,
  );
});
test("children of sibling spouses do not list their parents as aunts or uncles", () => {
  const relatives = json("c", "family", "Jaehaera").data;
  assert.ok(
    !relatives.some(
      (x) => x.relation === "uncles-aunts" && /Helaena|Aegon II/.test(x.name),
    ),
  );
  assert.ok(
    !relatives.some(
      (x) => x.relation === "cousins" && /Jaehaerys/.test(x.name),
    ),
  );
});
test("historical and show families are connected without inventing disputed fathers", () => {
  assert.match(run("c", "family", "Rhaenyra", "--type", "children"), /Visenya/);
  assert.match(
    run("c", "family", "Aegon I Targaryen", "--type", "siblings"),
    /Visenya/,
  );
  assert.match(run("c", "family", "Aerea", "--type", "parents"), /Uncrowned/);
  assert.match(run("c", "family", "Hugh", "--type", "parents"), /Saera/);
  assert.doesNotMatch(
    run("c", "family", "Hugh", "--type", "parents", "--canon", "book"),
    /Saera/,
  );
  assert.match(
    run("c", "family", "Addam", "--canon", "book", "--type", "siblings"),
    /Alyn/,
  );
  assert.doesNotMatch(
    run("c", "family", "Addam", "--canon", "book", "--type", "parents"),
    /Corlys|Laenor/,
  );
});

test("rider changes reach both directions, filters, comparisons and house trees", () => {
  const riders = json("d", "riders", "Sheepstealer", "--canon", "both");
  assert.deepEqual(
    riders.map((x) => x.data.riders),
    [["Rhaena Targaryen"], ["Nettles"]],
  );
  assert.match(run("c", "dragon", "Rhaena"), /Sheepstealer/);
  assert.match(
    run("d", "list", "--rider", "Rhaena", "--canon", "book"),
    /Morning/,
  );
  assert.match(
    run("d", "compare", "Sheepstealer", "Syrax", "--canon", "book"),
    /Nettles/,
  );
  assert.match(
    run("h", "tree", "Targaryen", "--root", "Daemon", "--riders"),
    /Rhaena Targaryen \[Sheepstealer\]/,
  );
  assert.match(run("h", "dragons", "Targaryen", "--canon", "book"), /Morning/);
  assert.match(
    run("relation", "Nettles", "Sheepstealer", "--canon", "book"),
    /rides/,
  );
});

test("family trees retain same-house marriages, both parents and collateral lines", () => {
  const args = [
    "h",
    "tree",
    "Targaryen",
    "--root",
    "Viserys I Targaryen",
    "--depth",
    "2",
    "--include-spouses",
  ];
  const edges = json(...args).edges;
  assert.equal(
    edges.filter((e) => e.label === "spouse" && /Aegon II|Helaena/.test(e.to))
      .length,
    1,
  );
  assert.ok(
    edges.some(
      (e) =>
        e.to === "Rhaenyra Targaryen" && e.label === "child with Aemma Arryn",
    ),
  );
  assert.ok(
    edges.some(
      (e) =>
        e.to === "Daeron Targaryen" &&
        e.label === "child with Alicent Hightower",
    ),
  );
  assert.equal(edges.filter((e) => e.to === "Jaehaera Targaryen").length, 2);
  assert.match(
    run("h", "tree", "Hightower", "--include-spouses"),
    /sibling: Otto Hightower/,
  );
  assert.match(
    run("h", "tree", "Hightower", "--include-spouses"),
    /spouse: Lynesse Hightower/,
  );
  assert.match(
    run("h", "tree", "Hightower", "--include-spouses"),
    /line: Otto Hightower\n.*Alyrie/,
  );
});

test("an unavailable person never fuzzy-matches another relative", () => {
  for (const args of [
    ["Hobert Hightower", "book"],
    ["Maelor", "show"],
    ["Nettles", "show"],
  ]) {
    const r = invoke("c", "info", args[0], "--canon", args[1]);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /No matching entry/);
  }
  for (const args of [
    ["Nettles"],
    ["d", "riders", "Morning"],
    ["c", "dragon", "Nettles"],
  ]) {
    const rows = json(...args, "--canon", "both");
    assert.deepEqual(rows[0].data, []);
    assert.match(rows[0].notes[0], /No matching entry/);
    assert.match(
      JSON.stringify(rows[1].data),
      args.includes("Morning") ? /Rhaena/ : /Sheepstealer/,
    );
  }
  assert.notEqual(
    invoke("c", "info", "NobodyHere", "--canon", "both").status,
    0,
  );
});
test("blood queries default to biological parents and respect explicit lineage", () => {
  const args = ["relation", "Laenor", "Jace", "--type", "blood"];
  assert.notEqual(json(...args).data[0]?.relationship, "father");
  assert.equal(
    json(...args, "--lineage", "legal").data[0].relationship,
    "father",
  );
  assert.equal(
    json("c", "relation", "Harwin", "Jace", "--type", "blood").data[0]
      .relationship,
    "father",
  );
});
