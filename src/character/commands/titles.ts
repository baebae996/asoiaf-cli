import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import {
  period,
  records,
  detail,
  groupsFor,
  scopeNote,
} from "../../institution/service.js";
import { honors } from "../../institution/honors.js";
export default defineCommand(
  "character titles <name>",
  "Show concurrent offices, titles and memberships",
  (db, [name], o) => {
    const p = db.person(name);
    if (db.canon === "book") {
      if (o.at || o.season || o.type)
        throw Error("Dated roles require --canon show");
      return {
        data: {
          name: p.name,
          titles: o.history ? (p.titles ?? []) : (p.titles?.slice(-1) ?? []),
        },
        pages: [p.page],
      };
    }
    const rows = records(o).filter((r) => r.person === p.name);
    const offices = rows
      .filter((r) => !r.group)
      .map((r) => ({ office: r.role, ...detail(r, o) }));
    const memberships = [...new Set(rows.flatMap(groupsFor))];
    const titles = honors(p, o);
    const include = (type: string) =>
      !o.type || o.type === "all" || o.type === type;
    return {
      data: {
        name: p.name,
        ...(include("office")
          ? { offices: offices.length ? offices : "Unknown" }
          : {}),
        ...(include("membership")
          ? { memberships: memberships.length ? memberships : "Unknown" }
          : {}),
        ...(include("title")
          ? { titles: titles.length ? titles : "Unknown" }
          : {}),
      },
      pages: [p.page, ...rows.map((r) => r.page)],
      notes: [scopeNote(o)],
    };
  },
  (c) => {
    period(c);
    choice(c, "type", ["all", "office", "title", "membership"]);
  },
);
