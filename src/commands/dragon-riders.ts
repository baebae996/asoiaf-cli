import { register } from "../cli.js";
register(
  "dragon riders <dragon>",
  "Look up the latest recorded rider or previous riders",
  (db, [name], o) => {
    const d = db.dragon(name),
      riders = db.names(d.riders);
    return {
      data: { dragon: d.name, riders: o.history ? riders : riders.slice(-1) },
      pages: [d.name],
    };
  },
  (c) => c.option("--history"),
);
