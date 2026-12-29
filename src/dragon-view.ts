import type { Dragon } from "./data.js";
import type { dragonState } from "./dragon-state.js";
import { mounts } from "./forces.js";
import type { Flags } from "./cli.js";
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
  if (d.name === "Vhagar") return at >= "S01E06" ? "Largest" : "Unknown";
  if (d.name === "Vermithor")
    return at >= "S02E07" ? "Second largest" : "Unknown";
  if (d.name === "Sheepstealer" && at >= "S02E06") return "Large";
  if (d.name === "Tyraxes" || d.name === "Stormcloud")
    return at >= "S02E05" ? "Hatchling" : "Unknown";
  return d.size;
}
