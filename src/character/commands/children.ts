import { selectRows } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";

import type { Person } from "../../core/types.js";
import { Catalog, unknown } from "../../core/catalog.js";
import { ageAt } from "../age.js";
import { chronology } from "../../timeline/chronology.js";
import { episodeEnd } from "../../core/episode.js";
import { timed } from "../../core/snapshot.js";

// Conservative visibility checkpoints for the recorded parent links, not
// birth dates or first credits. Undated background links require an undated query.
const recorded: Record<string, string> = {
  rhaenyra: "S01E01",
  infant: "S01E01",
  laena: "S01E01",
  laenor: "S01E01",
  alicent: "S01E01",
  aegon: "S01E03",
  helaena: "S01E04",
  aemond: "S01E06",
  jace: "S01E06",
  luke: "S01E06",
  joff: "S01E06",
  baela: "S01E06",
  rhaena: "S01E06",
  aegon3: "S01E08",
  viserys2: "S01E08",
  twinsJ: "S01E09",
  jaehaera: "S01E09",
  visenyaYoung: "S01E10",
  daeron: "S02E02",
  alyn: "S02E08",
  addam: "S02E08",
};

// Relative order can be known even without a precise year (or for the book,
// where we deliberately omit the show's birth years).
const siblingGroups = [
  ["rhaenyra", "infant", "aegon", "helaena", "aemond", "daeron"],
  ["jace", "luke", "joff", "aegon3", "viserys2", "visenyaYoung"],
  ["baela", "rhaena", "aegon3", "viserys2", "visenyaYoung"],
];
function orderChildren(children: Person[]) {
  const group = siblingGroups.find((ids) =>
    children.every((c) => ids.includes(c.id)),
  );
  return children.sort((a, b) =>
    group
      ? group.indexOf(a.id) - group.indexOf(b.id)
      : (a.birth ?? Infinity) - (b.birth ?? Infinity),
  );
}

export default defineCommand(
  "character children <name>",
  "List direct children with parents and optional show ages",
  (db, [name], o) => {
    if (db.canon !== "show" && (o.at || o.ages))
      throw Error("--at and --ages require --canon show");
    const at = episodeEnd(o.at);
    const parent = db.person(name);
    const both = o.lineage === "both";
    // The CLI supplies the legal catalog for combined, non-split commands.
    // Join by child ID, including children linked only on the biological side.
    const bio = both ? new Catalog(db.canon, "biological") : db;
    const ids = new Set(
      [...db.children(parent), ...bio.children(bio.byId(parent.id))].map(
        (c) => c.id,
      ),
    );
    const children = orderChildren(
      db.people.filter((p) => ids.has(p.id) && (!o.at || recorded[p.id] <= at)),
    );
    function father(catalog: Catalog, id: string) {
      return (
        catalog.parents(catalog.byId(id)).find((p) => p.gender === "male")
          ?.name ?? unknown
      );
    }
    function ageFields(p: Person) {
      if (!o.ages) return {};
      const { age, ageStatus, basis } = ageAt(p, at);
      return { age, ageStatus, ...(o.detail === "detailed" ? { basis } : {}) };
    }
    const visible = selectRows(children, o);
    const data = visible.map((p) => {
      return {
        name: p.name,
        ...ageFields(p),
        mother:
          db.parents(p).find((v) => v.gender === "female")?.name ?? unknown,
        ...(o.lineage !== "biological"
          ? { legalFather: father(db, p.id) }
          : {}),
        ...(o.lineage !== "legal"
          ? { biologicalFather: father(bio, p.id) }
          : {}),
      };
    });
    const notes: string[] = [];
    if (o.at)
      notes.push("Through " + at + ". Only dated parent links are included.");
    if (o.ages)
      notes.push(
        "Ages in years at " +
          at +
          " are approximate. This is not a list of survivors.",
      );
    if (!children.length)
      notes.push("No matching records. This does not establish childlessness.");
    if (
      db.canon === "book" &&
      o.lineage !== "legal" &&
      visible.some((p) => ["jace", "luke", "joff"].includes(p.id))
    )
      notes.push(
        "The biological father of the three Velaryon princes is disputed in the book.",
      );
    return {
      data,
      lineage: o.lineage,
      ...(o.at || o.ages ? { at } : {}),
      notes,
      pages: [
        parent.page,
        ...visible.map((c) => c.page),
        ...(o.ages ? [chronology] : []),
      ],
    };
  },
  (c) => {
    timed(c);
    c.option("--ages", "Include approximate show ages and age status");
  },
);
