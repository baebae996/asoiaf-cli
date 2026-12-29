import type { Dragon } from "../core/types.js";
import { records, type dragonState } from "./state.js";
import { mounts } from "../faction/forces.js";
import type { Flags } from "../core/options.js";
export type State = ReturnType<typeof dragonState>;
export function life(s: State) {
  return { status: s.status, condition: s.condition, lastRecord: s.lastRecord };
}
export function pairing(s: State) {
  return { rider: s.rider, relation: s.relation };
}
export function allegianceAt(name: string, o: Flags, at: string) {
  return (
    ["black", "green", "triarchy"].find((side) =>
      mounts(side, { detail: o.detail, at, depth: o.depth }).some(
        (row) => row.dragon === name,
      ),
    ) ?? "Unknown"
  );
}
export const asOf = (at: string) =>
  "Through " +
  at +
  ". Last recorded status, not necessarily seen in this episode. Unknown means insufficient evidence.";
// Ordinal claims have a time and comparison group. Other descriptions are bands.
export function sizeAt(d: Dragon, at: string) {
  const first = records[d.name]?.sightings[0];
  if (first && first > at) return "Unknown";
  if (d.name === "Vhagar") return at >= "S01E06" ? "Largest" : "Unknown";
  if (d.name === "Vermithor")
    return at >= "S02E07" ? "Second largest" : "Unknown";
  if (d.name === "Sheepstealer" && at >= "S02E06") return "Large";
  if (d.name === "Tyraxes" || d.name === "Stormcloud")
    return at >= "S02E05" ? "Small" : "Unknown";
  return d.size;
}

const bands = ["Largest", "Second largest", "Large", "Small"];
export function orderDragons(
  rows: Dragon[],
  sort: string | undefined,
  at: string,
) {
  if (!sort) return rows;
  const index = (d: Dragon) => {
    const i = bands.indexOf(sizeAt(d, at));
    return i < 0 ? bands.length : i;
  };
  return rows.sort(
    (a, b) =>
      (sort === "size" ? index(a) - index(b) : 0) ||
      a.name.localeCompare(b.name, "en"),
  );
}
export const sizeNote =
  "Approximate size groups, alphabetical within each group. Only the top two have an explicit order among living dragons. Unranked entries follow.";
