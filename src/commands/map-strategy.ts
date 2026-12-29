import { register } from "../cli.js";
import { assessment } from "../strategy.js";
register(
  "map strategy <place>",
  "Examine terrain and strategic value",
  (_, [name]) => {
    const data = assessment(name);
    return { data, pages: [data.name] };
  },
);
