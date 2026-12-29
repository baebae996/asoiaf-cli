import { defineCommand } from "../../core/command.js";

import { house } from "../../core/catalog.js";
export default defineCommand(
  "house branches <house>",
  "Look up recorded cadet branches",
  (_, [name]) => {
    const h = house(name);
    return {
      data: { parent: h.name, branches: h.branches ?? [] },
      pages: ["House " + h.name],
    };
  },
);
