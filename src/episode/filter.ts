import { house, type Catalog } from "../core/catalog.js";
import { episodeEnd, episodeKey, premiere } from "../core/episode.js";
import type { Flags } from "../core/options.js";
import { affiliation } from "../faction/allegiance.js";
import { faction } from "../faction/data.js";
import { place } from "../map/places.js";
import type { Scene } from "./events.js";
export function span(key: string) {
  const end = episodeEnd(key);
  return { start: key.length === 3 ? end.slice(0, 3) + "E01" : end, end };
}
export function recapSpan(
  key: string | undefined,
  { from, to, at }: { from?: unknown; to?: unknown; at?: string },
) {
  if (
    [key != null, at != null, from != null || to != null].filter(Boolean)
      .length !== 1
  )
    throw Error("Choose one episode or season, --at, or --from with --to");
  if (key != null) return span(key);
  if (at != null) return { start: premiere, end: episodeEnd(at) };
  if (typeof from !== "string" || typeof to !== "string")
    throw Error("Supply both --from and --to");
  const start = episodeKey(from),
    end = episodeKey(to);
  if (start > end) throw Error("--from cannot exceed --to");
  return { start, end };
}
export function matchesScene(db: Catalog, o: Flags, exclusive = false) {
  if (
    exclusive &&
    [o.character, o.location, o.faction, o.house].filter(Boolean).length > 1
  )
    throw Error("Choose only one subject filter");
  const who = o.character ? db.person(o.character).id : undefined;
  const family = o.house ? house(o.house).name : undefined;
  const side = o.faction ? faction(o.faction).name : undefined;
  const where = o.location ? place(o.location).name : undefined;
  return (r: Scene) =>
    (!who || r.people.includes(who)) &&
    (!where || r.location === where) &&
    (!family || r.people.some((id) => db.byId(id).house === family)) &&
    (!side ||
      r.people.some(
        (id) => affiliation(db.byId(id).name, { ...o, at: r.episode }) === side,
      ));
}
export const partial = "Selected records only. Missing evidence is Unknown.";
export const empty = "Unknown: no verified match in the selected coverage.";
