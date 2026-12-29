import { register } from "../cli.js";
import { factions } from "../factions.js";
register("faction list", "List indexed political groups", () => ({
  data: factions.map(({ name, aliases }) => ({ name, aliases })),
  pages: factions.map((f) => f.page),
}));
