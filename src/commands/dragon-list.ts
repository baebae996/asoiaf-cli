import { dragonSide } from "../forces.js";
import { register } from "../cli.js";
import { matches } from "../catalog.js";
register(
  "dragon list",
  "Find dragons by faction or rider",
  (db, _, o) => {
    const rider = typeof o.rider === "string" ? db.person(o.rider) : null;
    const data = db.dragons
      .filter(
        (d) =>
          matches(
            db.canon === "show" ? dragonSide(d.name, o, d.faction) : d.faction,
            o.faction,
          ) &&
          (!rider || d.riders.includes(rider.id)),
      )
      .map((d) => ({ name: d.name, trait: d.trait }));
    return { data, pages: data.slice(0, o.limit).map((d) => d.name) };
  },
  (c) => c.option("--faction <side>").option("--rider <name>"),
);
