import { register } from "../cli.js";
register(
  "character titles <name>",
  "Show the latest recorded title or the title history",
  (db, [name], o) => {
    const p = db.person(name);
    return {
      data: {
        name: p.name,
        titles: o.history ? (p.titles ?? []) : (p.titles?.slice(-1) ?? []),
      },
      pages: [p.page],
    };
  },
  (c) => c.option("--history"),
);
