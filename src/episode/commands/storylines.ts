import { defineCommand } from "../../core/command.js";
import { listResult } from "../../core/result.js";
import { threads, type Thread } from "../events.js";
import { scenes, evidence, describe } from "../indexed.js";
import { span, matchesScene, partial, empty } from "../filter.js";
export default defineCommand(
  "episode storylines <scope>",
  "Find storylines within an episode or season, including connected scenes",
  (db, [key], o) => {
    const { start, end } = span(key);
    const matches = matchesScene(db, o, true);
    const visible = scenes.filter(
      (r) => r.episode >= start && r.episode <= end,
    );
    // The subject chooses threads. Expand each one only inside the original window.
    const names = new Set<Thread>(
      visible.filter(matches).flatMap((r) => r.threads),
    );
    const rows = [...names].map((thread) => {
      const group = visible.filter((r) => r.threads.includes(thread));
      return { thread, group };
    });
    const detailed = o.detail === "detailed";
    return {
      ...listResult(
        rows,
        o,
        ({ thread, group }) => ({
          storyline: threads[thread],
          episodes: [...new Set(group.map((r) => r.episode))],
          progress: group.at(-1)!.event,
          ...(detailed
            ? { events: group.map((r) => describe(db, r, true)) }
            : {}),
        }),
        (r) => r.group.flatMap(evidence),
      ),
      notes: [
        rows.length ? partial : empty,
        "Subject filters select threads. Progress is the last indexed event in the requested range.",
      ],
    };
  },
  (c) => {
    c.option("--character <name>", "Find threads involving this character")
      .option("--location <name>", "Find threads involving this place")
      .option("--faction <name>", "Find threads involving this faction");
  },
);
