import type { Flags } from "./cli.js";
import type { Command } from "commander";
export function timed(c: Command) {
  c.option("--at <episode>", "End of season or episode, e.g. S02 or S02E08");
}
export function historical(c: Command) {
  timed(c);
  c.option("--history", "Include evidence with --detail detailed");
}
export function cutoff(o: Flags) {
  if (o.history && o.detail !== "detailed")
    throw Error("--history requires --detail detailed");
  return episodeEnd(o.at);
}
export function episodeEnd(at?: string) {
  if (!at) return "S03E08";
  const m = /^S0([123])(?:E(\d\d))?$/i.exec(at);
  const end = m?.[1] === "1" ? 10 : 8;
  if (!m || Number(m[2]) < 1 || Number(m[2]) > end)
    throw Error("Expected a covered season or episode, e.g. S02 or S02E08");
  return "S0" + m[1] + "E" + (m[2] ?? String(end).padStart(2, "0"));
}
export function first(o: Flags) {
  return !o.at && o.detail === "simple";
}
export function scope(o: Flags) {
  return first(o)
    ? "First documented affiliations, potentially from different episodes. Not a simultaneous roster."
    : "Last documented records through " + cutoff(o) + ". Coverage is partial.";
}
export interface Event {
  episode: string;
  side: string;
  evidence: string;
  page: string;
  holder?: string;
}
export function snapshot(events: Event[], o: Flags) {
  const end = cutoff(o),
    rows = events.filter((e) => e.episode <= end);
  return first(o) ? rows[0] : rows.at(-1);
}
export function describe(events: Event[], o: Flags) {
  const end = cutoff(o),
    row = snapshot(events, o);
  const visible = events.filter((e) => e.episode <= end);
  return {
    data: {
      side: row?.side ?? "Unknown",
      ...(row?.holder ? { holder: row.holder } : {}),
      episode: row?.episode,
      ...(o.detail === "detailed"
        ? {
            evidence: row?.evidence,
            changes: visible
              .slice(1)
              .map((e) => e.episode + " " + e.side + " — " + e.evidence),
            history: o.history ? visible : undefined,
          }
        : {}),
    },
    pages: (o.detail === "detailed" ? visible : row ? [row] : []).map(
      (e) => e.page,
    ),
    notes: [scope(o)],
  };
}
