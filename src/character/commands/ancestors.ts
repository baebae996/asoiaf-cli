import { traverseGenerations } from "../genealogy.js";
import { listResult } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";
import { choice, treeOptions } from "../../core/options.js";
export default defineCommand(
  "character ancestors <name>",
  "Trace ancestors by generation and parental line",
  (db, [name], o) => {
    const p = db.person(name);
    const rows = traverseGenerations(p, o.depth, (v) =>
      db
        .parents(v)
        .filter(
          (parent) =>
            o.line === "both" ||
            parent.gender === (o.line === "maternal" ? "female" : "male"),
        ),
    );
    return listResult(
      rows,
      o,
      ({ generation, person }) => ({ generation, name: person.name }),
      ({ person }) => [person.page],
      [p.page],
    );
  },
  (c) => {
    treeOptions(c);
    choice(c, "line", ["both", "paternal", "maternal"], "both");
  },
  { splitLineage: true },
);
