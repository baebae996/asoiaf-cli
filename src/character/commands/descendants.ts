import { traverseGenerations } from "../genealogy.js";
import { listResult } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";
import { treeOptions } from "../../core/options.js";
export default defineCommand(
  "character descendants <name>",
  "List descendants once at their nearest generation",
  (db, [name], o) => {
    const p = db.person(name);
    const rows = traverseGenerations(p, o.depth, db.children);
    return listResult(
      rows,
      o,
      ({ generation, person }) => ({ generation, name: person.name }),
      ({ person }) => [person.page],
      [p.page],
    );
  },
  treeOptions,
  { splitLineage: true },
);
