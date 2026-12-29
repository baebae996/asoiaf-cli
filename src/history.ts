import { battles } from "./battles.js";
import { yearAt, chronology } from "./character-age.js";
import { milestones } from "./milestones.js";
import type { Catalog } from "./catalog.js";
import type { Flags } from "./cli.js";
import { episodeEnd } from "./timeline.js";
export function visible(episode: string, o: Flags) {
  return (
    episode <= episodeEnd(o.at) &&
    (!o.season || episode.startsWith("S0" + o.season))
  );
}
export function inYears(year: number, o: Flags) {
  return year >= (o.from ?? 1) && year <= (o.to ?? Infinity);
}
export function history(db: Catalog, o: Flags) {
  episodeEnd(o.at);
  const records = milestones.map(({ ids, ...e }) => ({
    ...e,
    people: ids.map((id) => db.people.find((p) => p.id === id)!.name),
  }));
  for (const b of battles) {
    // Wait for the last covered episode before revealing a multi-episode roster.
    const [start, last] = b.episodes.split("–");
    const episode = last ? start.slice(0, 4) + last : start;
    records.push({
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
    .filter((e) => visible(e.episode, o) && inYears(e.year, o))
    .sort((a, b) => a.year - b.year || a.episode.localeCompare(b.episode));
}
export function eventRow({
  year,
  precision,
  episode,
  type,
  name,
}: ReturnType<typeof history>[number]) {
  return { year, precision, episode, type, name };
}
export function eventPages(rows: ReturnType<typeof history>) {
  return [...rows.map((e) => e.page), chronology];
}
