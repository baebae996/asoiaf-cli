import { register } from "../cli.js";
import { dragon } from "../catalog.js";
register(
  "dragon info <dragon>",
  "Show distinguishing traits and relative size",
  (db, [name], o) => {
    const d = dragon(name),
      detail = o.detail === "detailed",
      model = db.canon === "show" && d.name === "Vhagar";
    return {
      data: {
        name: d.name,
        aliases: d.aliases,
        size: d.size,
        trait: d.trait,
        ...(detail
          ? {
              riders: db.names(d.riders),
              faction: d.faction,
              productionModel: model
                ? "Approx. 90 m long, 150 m wingspan (VFX model)"
                : undefined,
            }
          : {}),
      },
      pages: [
        d.name,
        ...(model && detail
          ? [
              "https://www.artofvfx.com/house-of-the-dragon-sven-martin-vfx-supervisor-pixomondo/",
            ]
          : []),
      ],
    };
  },
);
