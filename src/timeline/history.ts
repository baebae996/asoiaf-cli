import { battles } from "../military/battles.js";
import { yearAt, chronology } from "./chronology.js";
import { milestones } from "./events.js";
import type { Catalog } from "../core/catalog.js";
import type { Flags } from "../core/options.js";
import { episodeEnd, duringSeason } from "../core/episode.js";
export function visible(episode: string, o: Flags) {
  return episode <= episodeEnd(o.at) && duringSeason(episode, o.season);
}
export function inYears(year: number, o: Flags) {
  return year >= (o.from ?? 1) && year <= (o.to ?? Infinity);
}
export function history(db: Catalog, o: Flags) {
  episodeEnd(o.at);
  const records = milestones.map(({ ids, ...e }) => ({
    ...e,
    people: ids.map((id) => db.byId(id).name),
  }));
  for (const b of battles) {
    // Wait for the last covered episode before revealing a multi-episode roster.
    const [start, last] = b.episodes.split("–");
    const episode = last ? start.slice(0, 4) + last : start;
    records.push({
      interval: undefined,
      name: b.name,
      aliases: b.aliases,
      page: b.page,
      type: "military",
      summary: b.goal,
      people: b.forces.flatMap((f) => f.leaders),
      year: yearAt(episode),
      episode,
      precision: "estimated",
    });
  }
  return records
    .filter(
      (e) =>
        visible(e.episode, o) &&
        (e.year === null ? !o.from && !o.to : inYears(e.year, o)),
    )
    .sort(
      (a, b) =>
        (a.year ?? yearAt(a.episode)) - (b.year ?? yearAt(b.episode)) ||
        a.episode.localeCompare(b.episode),
    );
}
export function eventRow({
  year,
  precision,
  interval,
  episode,
  type,
  name,
}: ReturnType<typeof history>[number]) {
  return {
    year: year ?? "Unknown",
    precision,
    ...(interval ? { interval } : {}),
    episode,
    type,
    name,
  };
}
export function eventPages(rows: ReturnType<typeof history>) {
  return [...rows.map((e) => e.page), chronology];
}
