import { defineCommand } from "../../core/command.js";

export default defineCommand(
  "character dragon <name>",
  "Find recorded mounts for a rider",
  (db, [name]) => {
    const p = db.person(name),
      mounts = db.mounts(p);
    return {
      data: {
        name: p.name,
        rider: mounts.length ? "Yes" : "No known mount",
        dragons: mounts.map((d) => d.name),
      },
      pages: [p.page, ...mounts.map((d) => d.name)],
    };
  },
);
