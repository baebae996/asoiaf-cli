import type { Configure } from "../core/command.js";
import { choice } from "../core/options.js";
export const relationOptions: Configure = (c) => {
  choice(
    c,
    "type",
    [
      "all",
      "blood",
      "marriage",
      "political",
      "social",
      "feudal",
      "alliance",
      "rivalry",
      "membership",
      "land",
      "rider",
    ],
    "all",
  );
  c.option("--all", "Include alternate paths");
  c.addHelpText(
    "after",
    "--type blood uses biological ancestry unless --lineage is specified.",
  );
};
