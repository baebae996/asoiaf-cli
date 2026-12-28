import { register } from "../cli.js";
import { house } from "../catalog.js";
register(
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
