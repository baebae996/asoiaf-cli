import { defineCommand } from "../../core/command.js";

export default defineCommand(
  "character aliases <name>",
  "List alternate English names and epithets",
  (db, [name]) => {
    const p = db.person(name);
    return {
      data: { name: p.name, aliases: p.aliases ?? [] },
      pages: [p.page],
    };
  },
);
