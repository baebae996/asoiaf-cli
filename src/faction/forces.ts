import { roster, member } from "./allegiance.js";
import { holdings } from "../map/holdings.js";
import { places, filters } from "../map/places.js";
import { snapshot, cutoff } from "../core/snapshot.js";
import type { Flags } from "../core/options.js";
export function territories(side: string, o: Flags) {
  return places.flatMap((p) => {
    const e = snapshot(holdings[p.name] ?? [], o);
    return e?.side === side && filters(p, o) ? [{ p, e }] : [];
  });
}
const bonds: [string, string, string][] = [
  ["Vhagar", "Aemond Targaryen", "S01E09"],
  ["Dreamfyre", "Helaena Targaryen", "S01E10"],
  ["Sunfyre", "Aegon II Targaryen", "S01E09"],
  ["Caraxes", "Daemon Targaryen", "S01E10"],
  ["Syrax", "Rhaenyra Targaryen", "S01E10"],
  ["Meleys", "Rhaenys Targaryen", "S01E10"],
  ["Moondancer", "Baela Targaryen", "S01E10"],
  ["Arrax", "Lucerys Velaryon", "S01E10"],
  ["Vermax", "Jacaerys Velaryon", "S01E10"],
  ["Seasmoke", "Addam of Hull", "S02E07"],
  ["Vermithor", "Hugh Hammer", "S02E07"],
  ["Tessarion", "Daeron Targaryen", "S02E07"],
  ["Silverwing", "Ulf White", "S02E07"],
];
export function mounts(side: string, o: Flags) {
  const rider = typeof o.rider === "string" ? member(o.rider).name : undefined;
  const rows = roster(side, o);
  return bonds.flatMap(([dragon, name, start]) => {
    const m = rows.find((r) => r.name === name);
    if (!m || start > cutoff(o) || (rider && name !== rider)) return [];
    return [
      {
        dragon,
        rider: name,
        episode: m.episode > start ? m.episode : start,
        page: m.page,
      },
    ];
  });
}
export function dragonSide(dragon: string, o: Flags, fallback?: string) {
  const bond = bonds.find(([d]) => d === dragon);
  if (!bond) return fallback;
  return snapshot(member(bond[1]).events, o)?.side;
}
