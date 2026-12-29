import type { Catalog } from "../core/catalog.js";
import type { Dragon } from "../core/types.js";
import { episodeEnd } from "../core/episode.js";

// Episodes are end-of-episode evidence boundaries, not inferred hatch dates.
// Sightings are separate from bonds: a rider can disappear while a dragon survives.
type RecordEntry = {
  sightings: string[];
  death?: string;
  historical?: boolean;
  inferred?: boolean;
  wild?: boolean;
  changes?: [string, "injured" | "missing" | "unknown", "unknown" | "alive"][];
};
function observed(
  episodes: string,
  extra: Partial<RecordEntry> = {},
): RecordEntry {
  return { sightings: episodes.split(" "), ...extra };
}
const past: RecordEntry = { historical: true, sightings: [] };
const unconfirmed: RecordEntry = { sightings: [], wild: true, inferred: true };
export const records: Record<string, RecordEntry> = {
  Balerion: past,
  Meraxes: past,
  Quicksilver: past,
  Cannibal: unconfirmed,
  "Grey Ghost": unconfirmed,
  Vhagar: observed(
    "S01E06 S01E07 S01E10 S02E01 S02E04 S02E07 S02E08 S03E02 S03E05 S03E08",
    {
      changes: [
        ["S01E02", "missing", "unknown"],
        ["S01E06", "unknown", "alive"],
      ],
    },
  ),
  Caraxes: observed(
    "S01E01 S01E02 S01E03 S01E04 S01E06 S01E07 S01E10 S02E02 S02E03 S02E05 S02E06 S02E08 S03E01 S03E02 S03E03 S03E04 S03E07 S03E08",
  ),
  Syrax: observed(
    "S01E01 S01E02 S01E06 S01E07 S01E08 S01E10 S02E01 S02E06 S02E07 S02E08 S03E02 S03E07",
  ),
  Meleys: observed("S01E05 S01E07 S01E09 S01E10 S02E01 S02E04", {
    death: "S02E04",
  }),
  Arrax: observed("S01E10", { death: "S01E10" }),
  Vermax: observed("S01E06 S01E10 S02E05 S02E08 S03E01", { death: "S03E01" }),
  Dreamfyre: observed("S01E06 S01E07 S01E10 S02E08"),
  Vermithor: observed(
    "S01E10 S02E07 S03E01 S03E02 S03E03 S03E04 S03E06 S03E08",
  ),
  Silverwing: observed(
    "S01E10 S02E07 S02E08 S03E01 S03E02 S03E03 S03E06 S03E08",
  ),
  Sunfyre: observed("S01E06 S01E07 S02E04 S02E05 S03E07 S03E08", {
    changes: [
      ["S02E04", "injured", "alive"],
      ["S02E08", "injured", "unknown"],
      ["S03E07", "injured", "alive"],
    ],
  }),
  Seasmoke: observed(
    "S01E03 S01E05 S01E07 S01E10 S02E02 S02E03 S02E06 S02E07 S02E08 S03E01 S03E02 S03E05 S03E06 S03E07",
  ),
  Moondancer: observed(
    "S01E06 S01E10 S02E03 S02E08 S03E01 S03E02 S03E05 S03E06 S03E07",
  ),
  Tessarion: observed("S02E03 S02E07 S02E08 S03E01 S03E03 S03E04 S03E08"),
  Sheepstealer: observed("S02E06 S02E08 S03E01 S03E02 S03E04 S03E07", {
    wild: true,
    changes: [["S03E07", "injured", "alive"]],
  }),
  Tyraxes: observed("S01E10 S02E03 S02E05"),
  Stormcloud: observed("S02E03 S02E05 S02E06"),
};
type Bond = { start: string; end?: string; flown?: string | null };
const bonds: Record<string, Bond> = {
  laena: { start: "S01E06", end: "S01E06" },
  aemond: { start: "S01E07" },
  laenor: { start: "S01E03", end: "S01E07" },
  addam: { start: "S02E06" },
  daemon: { start: "S01E01" },
  rhaenyra: { start: "S01E01" },
  rhaenys: { start: "S01E05" },
  aegon: { start: "S01E06", flown: "S01E07" },
  helaena: { start: "S01E07", end: "S03E08" },
  daeron: { start: "S02E03", flown: "S02E07" },
  hugh: { start: "S02E07" },
  ulf: { start: "S02E07" },
  baela: { start: "S01E06", flown: "S02E03" },
  jace: { start: "S01E06", flown: "S01E10" },
  luke: { start: "S01E10" },
  joff: { start: "S01E10", flown: null },
  aegon3: { start: "S02E03", flown: null },
  rhaena: { start: "S03E01" },
};
export function showEnd(db: Catalog, at?: string) {
  if (db.canon !== "show")
    throw Error(
      "Episode-based dragon records are only available for --canon show",
    );
  return episodeEnd(at);
}
export function dragonState(db: Catalog, d: Dragon, at: string) {
  const r = records[d.name];
  if (!r || db.canon !== "show") throw Error("No show record for " + d.name);
  const seen = r.sightings.filter((ep) => ep <= at).at(-1);
  const change = r.changes?.filter(([ep]) => ep <= at).at(-1);
  const dead = r.historical || !!(r.death && r.death <= at);
  const status = dead ? "dead" : (change?.[2] ?? (seen ? "alive" : "unknown"));
  const history = d.riders.filter((id) => !bonds[id] || bonds[id].start <= at);
  const id = history.at(-1),
    bond = id ? bonds[id] : undefined;
  const active = !dead && bond && (!bond.end || at < bond.end) ? id : undefined;
  const wild = !!r.wild && !active && at >= "S01E10";
  const uncertain = active === "daeron" && at >= "S03E08";
  const relation = active
    ? uncertain
      ? "rider missing"
      : bond?.flown === null || (bond?.flown && at < bond.flown)
        ? "bonded"
        : "rider"
    : wild
      ? "wild"
      : dead
        ? "deceased"
        : !seen
          ? "unknown"
          : "unclaimed";
  const rider = active
    ? db.byId(active).name
    : relation === "unknown"
      ? "Unknown"
      : "None";
  const lastRecord = r.historical
    ? "Pre-series"
    : dead
      ? r.death
      : ([seen, change?.[0]]
          .filter((s): s is string => !!s)
          .sort()
          .at(-1) ?? "Unknown");
  const known = lastRecord !== "Unknown" || wild;
  const pages = known ? [d.name] : [];
  if (d.name === "Vhagar" && at >= "S03E08")
    pages.push("The Treasons at Tumbleton");
  if (d.name === "Dreamfyre" && at >= "S03E08")
    pages.push("The Treasons at Tumbleton");
  if (uncertain) pages.push("Daeron Targaryen");
  return {
    known,
    status,
    condition: dead ? "unknown" : (change?.[1] ?? "unknown"),
    lastRecord,
    history: known ? db.names(history) : [],
    active,
    rider,
    relation,
    wild,
    inferred: !!r.inferred && wild,
    pages,
  };
}
export const wildNote =
  "Cannibal and Grey Ghost are inferred names for wild dragons mentioned collectively. Their individual survival is unconfirmed.";

// A bond qualifies even if no flight has been shown, just as in dragon list.
export function activeRidersAt(db: Catalog, at: string) {
  const riders = new Set<string>();
  for (const dragon of db.dragons) {
    const state = dragonState(db, dragon, at);
    if (state.known && state.active) riders.add(state.active);
  }
  return riders;
}
