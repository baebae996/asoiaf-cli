import { register } from "../cli.js";
import { dragon } from "../catalog.js";
register(
  "dragon compare <first> <others...>",
  "Compare two or more dragons side by side",
  (db, args, o) => {
    const list = [...new Set(args.map(dragon))];
    if (list.length < 2) throw Error("Specify at least two different dragons");
    return {
      data: list.map((d) => ({
        name: d.name,
        size: d.size,
        trait: d.trait,
        rider: db.names(d.riders).at(-1),
        ...(o.detail === "detailed" ? { riders: db.names(d.riders) } : {}),
      })),
      pages: list.map((d) => d.name),
    };
  },
);
