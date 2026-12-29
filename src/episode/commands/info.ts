import { scenes, evidence } from "../indexed.js";
import { defineCommand } from "../../core/command.js";
import { jumps, yearAt, chronology } from "../../timeline/chronology.js";
import { article, credit, guide, overview } from "../guide.js";
export default defineCommand(
  "episode info <episode>",
  "Look up episode credits and approximate chronology",
  (_, [key], o) => {
    const e = guide(key),
      detailed = o.detail === "detailed";
    const events = scenes.filter((r) => r.episode === e.episode);
    const gap = jumps.find(
      ([from, to]) => !from.includes("prologue") && to === e.episode,
    );
    return {
      data: {
        ...overview(e, detailed),
        ...(detailed ? { events: events.map((r) => r.event) } : {}),
        directors: e.directors,
        writers: e.writers,
        approximateYearAC: yearAt(e.episode),
        sincePrevious: e.episode === "S01E01" ? "N/A" : (gap?.[2] ?? "Unknown"),
      },
      pages: [
        e.url,
        chronology,
        ...(detailed ? [article(e.episode), ...events.flatMap(evidence)] : []),
      ],
      notes: [
        credit,
        "Estimated main-story year. Excludes the opening prologue.",
      ],
    };
  },
);
