import { defineCommand } from "../../core/command.js";
import { episodeKey } from "../../core/episode.js";
import { choice } from "../../core/options.js";
import { article, guide, credit } from "../guide.js";
import { appearances, modes } from "../appearances.js";
import { records } from "../../institution/service.js";

export default defineCommand(
  "episode previous <character>",
  "Find verified earlier appearances, excluding the current episode",
  (db, [name], o) => {
    const person = db.person(name);
    const before = episodeKey(o.at!);
    const rows = appearances(person, before);
    const matches = rows.filter((r) => o.type === "all" || o.type === r.type);
    const episodes = [...new Set(matches.map((r) => r.episode))].slice(
      0,
      o.limit ?? 1,
    );
    const gaps = (person.episodes ?? []).filter(
      (ep) =>
        ep < before &&
        ep >= (episodes.at(-1) ?? "") &&
        !rows.some((r) => r.episode === ep),
    );
    const pages: string[] = [];
    const data = episodes.map((episode) => {
      const parts = matches.filter((r) => r.episode === episode);
      const e = guide(episode);
      pages.push(
        e.url,
        article(episode),
        ...parts.flatMap((r) => (r.page ? [r.page] : [])),
      );
      const jobs = records({ ...o, at: episode }).filter(
        (r) =>
          r.person === person.name &&
          ["appointed", "acting"].includes(r.status) &&
          !r.group,
      );
      return {
        episode,
        title: e.title,
        types: [...new Set(parts.map((r) => r.type))],
        locations: [...new Set(parts.map((r) => r.location))],
        event: parts[0].event,
        ...(o.detail === "detailed"
          ? {
              events: parts.map((r) => r.event),
              officesAtEpisodeEnd: jobs.length
                ? jobs.map((r) => r.role)
                : "Unknown",
            }
          : {}),
      };
    });
    const uncertain = !data.length || gaps.some((ep) => ep > episodes[0]);
    return {
      data,
      pages,
      notes: [
        uncertain
          ? "Latest qualifying appearance: Unknown."
          : "Most recent verified appearance in the index.",
        ...(gaps.length
          ? [
              "Unclassified credits: " +
                gaps.join(", ") +
                ". Earlier results may be incomplete.",
            ]
          : []),
        "Partial scene coverage. Mentions and credits alone do not establish an appearance.",
        credit,
      ],
    };
  },
  (c) => {
    c.requiredOption(
      "--at <episode>",
      "Current episode (excluded)",
      episodeKey,
    );
    choice(c, "type", modes, "present");
  },
);
