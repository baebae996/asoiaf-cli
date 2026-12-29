import { listResult } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";

import { assessment } from "../strategy.js";
export default defineCommand(
  "map compare <first> <others...>",
  "Compare strategic features",
  (_, names, o) => {
    const data = names.map(assessment);
    return listResult(
      data,
      o,
      (d) => d,
      (d) => [d.name],
    );
  },
);
