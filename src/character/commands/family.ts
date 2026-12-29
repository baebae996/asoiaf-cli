import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import type { Person } from "../../core/types.js";
const types = [
  "parents",
  "children",
  "siblings",
  "spouses",
  "grandparents",
  "grandchildren",
  "uncles-aunts",
  "cousins",
];
export default defineCommand(
  "character family <name>",
  "Trace close relatives and distinguish half siblings",
  (db, [name], o) => {
    const p = db.person(name),
      parents = db.parents(p),
      children = db.children(p);
    const older = parents
      .flatMap(db.siblings)
      .filter((v) => !parents.includes(v));
    const sets: Record<string, Person[]> = {
      parents,
      children,
      siblings: db.siblings(p),
      spouses: db.spouses(p),
      grandparents: parents.flatMap(db.parents),
      grandchildren: children.flatMap(db.children),
      "uncles-aunts": older,
      cousins: older
        .flatMap(db.children)
        .filter((v) => !db.siblings(p).includes(v)),
    };
    const data = Object.entries(sets)
      .filter(([k]) => o.type === "all" || o.type === k)
      .flatMap(([k, values]) =>
        [...new Set(values)]
          .filter((v) => v !== p)
          .map((v) => {
            let relation = k;
            if (k === "siblings") {
              const common = db
                .parents(v)
                .filter((parent) => parents.includes(parent));
              if (common.length === 2) relation = "full sibling";
              else if (
                common.length === 1 &&
                parents.length === 2 &&
                v.parents?.length === 2
              )
                relation =
                  common[0].gender === "male"
                    ? "paternal half sibling"
                    : "maternal half sibling";
              else relation = "sibling";
            }
            if (k === "parents")
              relation = v.gender === "male" ? "father" : "mother";
            return { relation, name: v.name };
          }),
      );
    const disputed =
      db.canon === "book" && ["jace", "joff", "luke"].includes(p.id);
    return {
      data,
      pages: [p.page],
      notes:
        disputed && o.detail === "detailed"
          ? ["Disputed: Harwin Strong. Biological father unknown."]
          : [],
    };
  },
  (c) => choice(c, "type", ["all", ...types], "all"),
  { splitLineage: true },
);
