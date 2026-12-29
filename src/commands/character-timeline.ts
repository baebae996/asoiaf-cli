import { register, range, choice } from "../cli.js";
import { events } from "../data.js";
import { episodeEnd } from "../core/episode.js";
import { timed } from "../timeline.js";
import { history, inYears, eventPages } from "../history.js";
import { records } from "../service.js";
import { yearAt } from "../character-age.js";
register(
  "character timeline <name>",
  "Combine personal milestones, offices, military events and appearances",
  (db, [name], o) => {
    const p = db.person(name);
    if (db.canon === "book") {
      if (o.at || o.type)
        throw Error("Episode and category filters require --canon show");
      return {
        data: events
          .filter(
            ([year, ids]) =>
              year <= 103 && year > 1 && ids.includes(p.id) && inYears(year, o),
          )
          .map(([year, , event]) => ({ year, event })),
        pages: [p.page],
      };
    }
    const end = episodeEnd(o.at);
    const rows: {
      year: number | string;
      interval?: string;
      episode: string;
      type: string;
      event: string;
      precision: string;
    }[] = [];
    const include = (type: string) =>
      !o.type || o.type === "all" || o.type === type;
    const past = history(db, o).filter(
      (e) => e.people.includes(p.name) && include(e.type),
    );
    for (const e of past)
      rows.push({
        year: e.year ?? "Unknown",
        ...(e.interval ? { interval: e.interval } : {}),
        episode: e.episode,
        type: e.type,
        event: e.name,
        precision: e.precision,
      });
    if (
      include("family") &&
      p.birth &&
      inYears(p.birth, o) &&
      !["jace", "joff"].includes(p.id) &&
      (!o.at || (p.episodes?.[0] ?? "Z") <= end) &&
      p.birth <= yearAt(end)
    )
      rows.push({
        year: p.birth,
        episode: "Unknown",
        type: "family",
        event: "Birth",
        precision: "estimated",
      });
    function push(episode: string, type: string, event: string) {
      const year =
        p.id === "jae" && episode === "S01E01" ? 101 : yearAt(episode);
      if (episode <= end && inYears(year, o))
        rows.push({ year, episode, type, event, precision: "estimated" });
    }
    const terms = include("office")
      ? records({ ...o, history: true }).filter(
          (r) => r.person === p.name && !r.group,
        )
      : [];
    for (const r of terms) {
      const action = r.continued
        ? "Continued with " + r.side
        : r.status === "nominated"
          ? "Proposed"
          : r.status === "acting"
            ? "Acting"
            : r.appointed
              ? "Appointed"
              : "First documented";
      push(r.first, "office", action + " — " + r.role);
      if (r.released) push(r.released, "office", "Left — " + r.role);
    }
    if (include("appearance"))
      for (const ep of p.episodes ?? []) push(ep, "appearance", "Appearance");
    const order = (r: (typeof rows)[number]) =>
      typeof r.year === "number" ? r.year : yearAt(r.episode);
    rows.sort(
      (a, b) => order(a) - order(b) || a.episode.localeCompare(b.episode),
    );
    return {
      data: rows,
      pages: [p.page, ...eventPages(past), ...terms.map((r) => r.page)],
      notes: [
        rows.length
          ? "AC years. Episode is the evidence point, not necessarily the event date."
          : "Unknown — no matching evidence.",
      ],
    };
  },
  (c) => {
    range(c);
    timed(c);
    choice(c, "type", [
      "all",
      "office",
      "family",
      "military",
      "political",
      "appearance",
    ]);
  },
);
