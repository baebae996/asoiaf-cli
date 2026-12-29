import { defineCommand } from "../../core/command.js";

import { assessment } from "../strategy.js";
export default defineCommand(
  "map strategy <place>",
  "Examine terrain and strategic value",
  (_, [name]) => {
    const data = assessment(name);
    return { data, pages: [data.name] };
  },
);
