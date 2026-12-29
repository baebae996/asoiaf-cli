import Fuse from "fuse.js";
import { defineCommand } from "../../core/command.js";
import { normalize } from "../../core/search.js";
import { seasons, duringSeason, episodeEnd } from "../../core/episode.js";
import { choice } from "../../core/options.js";
import { timed } from "../../core/snapshot.js";
import { listResult } from "../../core/result.js";
import { categories, type Scene } from "../events.js";
import { mentions } from "../mentions.js";
import { scenes, describe, evidence } from "../indexed.js";
import { partial, empty, matchesScene } from "../filter.js";

type Hit = Scene & { origin?: Scene };
export default defineCommand(
  "episode search <keyword>",
  "Search selected events and later references, without dialogue",
  (db, [keyword], o) => {
    const q = normalize(keyword);
    if (!q) throw Error("Enter an English keyword");
    const end = episodeEnd(o.at),
      matches = matchesScene(db, o);
    const pool: Hit[] = [
      ...(o.match === "mention" ? [] : scenes),
      ...(o.match === "event" ? [] : mentions),
    ];
    const items = pool
      .filter(
        (r) =>
          r.episode <= end &&
          duringSeason(r.episode, o.season) &&
          (!o.type || r.type === o.type) &&
          matches(r),
      )
      .map((row) => ({
        row,
        keys: [
          row.event,
          ...row.aliases,
          ...db.names(row.people),
          row.location,
        ].map(normalize),
      }));
    const hits = new Fuse(items, {
      keys: ["keys"],
      threshold: 0.29,
      ignoreLocation: true,
      includeScore: true,
    }).search(q);
    // Prefer literal terms. For short words a one-letter substitution often
    // returns unrelated results (e.g. "oath" matching "Otto" or "death").
    const literal = items.filter((item) =>
      item.keys.some((k) => (" " + k + " ").includes(" " + q + " ")),
    );
    const rows = literal.length
      ? literal
          .map((item) => item.row)
          .sort((a, b) => a.episode.localeCompare(b.episode))
      : q.length < 5
        ? []
        : hits.map((hit) => hit.item.row);

    const result = listResult(
      rows,
      { limit: o.limit ?? 5 },
      (r) => ({
        ...describe(db, r, o.detail === "detailed"),
        match: r.origin ? "mention" : "event",
        eventEpisode: r.origin?.episode ?? r.episode,
        ...(r.origin ? { original: r.origin.event } : {}),
      }),
      (r) => [...evidence(r), ...(r.origin ? evidence(r.origin) : [])],
    );
    return {
      ...result,
      notes: [
        rows.length ? partial : empty,
        "Episode marks coverage or disclosure, not necessarily the date of occurrence.",
      ],
    };
  },
  (c) => {
    timed(c);
    choice(c, "season", seasons);
    choice(c, "type", [...categories]);
    choice(c, "match", ["event", "mention", "all"], "all");
    c.option("--character <name>", "Participant in the indexed scene").option(
      "--location <name>",
      "Location of the scene",
    );
  },
);
