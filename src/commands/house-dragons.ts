import { register } from "../cli.js";
import { house } from "../catalog.js";
register(
  "house dragons <house>",
  "Connect dragons to riders born into this house",
  (db, [name]) => {
    const h = house(name);
    return {
      data: db
        .members(h)
        .flatMap((p) =>
          db.mounts(p).map((d) => ({ dragon: d.name, rider: p.name })),
        ),
      pages: ["House " + h.name],
    };
  },
);
