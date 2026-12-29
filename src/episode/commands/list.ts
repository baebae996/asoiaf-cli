import { defineCommand } from "../../core/command.js";
import { duringSeason, seasons } from "../../core/episode.js";
import { choice } from "../../core/options.js";
import { listResult } from "../../core/result.js";
import { metadata } from "../metadata.js";
import { article, credit, overview } from "../guide.js";
export default defineCommand(
  "episode list",
  "Browse episode titles, dates and running times",
  (_, __, o) => {
    const detailed = o.detail === "detailed";
    return {
      ...listResult(
        metadata.filter((e) => duringSeason(e.episode, o.season)),
        o,
        (e) => overview(e, detailed),
        (e) => (detailed ? [e.url, article(e.episode)] : [e.url]),
      ),
      notes: [credit],
    };
  },
  (c) => choice(c, "season", seasons),
);
