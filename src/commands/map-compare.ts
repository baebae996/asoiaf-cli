import { register } from "../cli.js";
import { assessment } from "../strategy.js";
register(
  "map compare <first> <others...>",
  "Compare strategic features",
  (_, names) => {
    const data = names.map(assessment);
    return { data, pages: data.map((d) => d.name) };
  },
);
