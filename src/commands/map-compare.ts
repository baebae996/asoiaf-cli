import { listResult } from "../core/result.js";
import { register } from "../cli.js";
import { assessment } from "../strategy.js";
register(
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
