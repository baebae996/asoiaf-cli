import type { Catalog } from "../core/catalog.js";
import { switches, affiliation } from "../faction/allegiance.js";
import { factionKey } from "../faction/data.js";
import { holdings } from "../map/holdings.js";
import { battles, battleDisclosure } from "../military/battles.js";
import { records, dragonState } from "../dragon/state.js";
import { service } from "../institution/appointments.js";
import { scenes } from "./indexed.js";
import { article } from "./guide.js";
export const kinds = [
  "office",
  "allegiance",
  "territory",
  "dragon",
  "military",
  "family",
] as const;
type Change = {
  episode: string;
  type: (typeof kinds)[number];
  entity: string;
  before: string;
  after: string;
  people: string[];
  sides: string[];
  pages: string[];
  evidence: string;
};
function offices() {
  const rows: Change[] = [];
  for (const r of service) {
    if (r.group || r.status !== "appointed") continue;
    for (const episode of [r.appointed, r.released]) {
      if (!episode) continue;
      const side = episode < "S01E09" ? "Unknown" : r.side;
      const existing = rows.find(
        (c) =>
          c.episode === episode && c.entity === r.role && c.sides[0] === side,
      );
      const row: Change = existing ?? {
        type: "office",
        episode,
        entity: r.role,
        before: "Unknown",
        after: "Unknown",
        people: [],
        sides: [side],
        pages: [article(episode), r.page],
        evidence:
          "Documented appointment or departure. Unknown does not imply vacancy.",
      };
      if (!existing) rows.push(row);
      row.people.push(r.person);
      if (episode === r.appointed) row.after = r.person;
      else {
        row.before = r.person;
        if (
          service.some(
            (t) =>
              t.first === episode &&
              t.role === r.role &&
              t.side === side &&
              t.status === "vacant",
          )
        )
          row.after = "Vacant";
      }
    }
  }
  return rows;
}
function territories() {
  const rows: Change[] = [];
  for (const [entity, events] of Object.entries(holdings)) {
    events.forEach((e, i) => {
      const previous = events[i - 1];
      // These openings have explicit evidence of a takeover, independent of
      // first observation. Do not infer a previous faction from a house seat.
      const capture =
        (entity === "Tumbleton" && e.episode === "S03E03") ||
        (entity === "Harrenhal" && e.episode === "S02E03");
      if (!previous && capture) {
        rows.push({
          episode: e.episode,
          type: "territory",
          entity,
          before: "Unknown",
          after: e.side,
          people: e.holder ? [e.holder] : [],
          sides: [e.side],
          pages: [article(e.episode), e.page],
          evidence: e.evidence,
        });
        return;
      }
      if (
        !previous ||
        e.side === "Unknown" ||
        previous.side === "Unknown" ||
        previous.side === e.side
      )
        return;
      const battle = battles.find(
        (b) =>
          b.location === entity && battleDisclosure(b.episodes) === e.episode,
      );
      rows.push({
        episode: e.episode,
        type: "territory",
        entity,
        before: previous.side,
        after: e.side,
        people: [
          e.holder ?? "",
          ...(battle?.forces.flatMap((f) => f.leaders) ?? []),
        ],
        sides: [previous.side, e.side],
        pages: [article(e.episode), previous.page, e.page],
        evidence: e.evidence,
      });
    });
  }
  return rows;
}
function dragons(db: Catalog) {
  const rows: Change[] = [];
  for (const dragon of db.dragons) {
    const entity = dragon.name,
      r = records[entity];
    function change(
      episode: string,
      before: string,
      after: string,
      evidence: string,
    ) {
      const state = dragonState(db, dragon, episode);
      const rider = state.history.at(-1);
      rows.push({
        episode,
        type: "dragon",
        entity,
        before,
        after,
        evidence,
        people: rider ? [rider] : [],
        sides: [],
        pages: [article(episode), entity],
      });
    }
    if (r.death)
      change(r.death, "Alive", "Dead", "Death recorded in this episode.");
    const injury = r.changes?.find((c) => c[1] === "injured");
    if (injury)
      change(
        injury[0],
        "Unknown",
        "Injured",
        "Injury documented. Earlier condition unspecified.",
      );
  }
  // Only explicit claims, not the first time an established rider is seen.
  for (const [episode, entity] of [
    ["S01E07", "Vhagar"],
    ["S02E06", "Seasmoke"],
    ["S02E07", "Vermithor"],
    ["S02E07", "Silverwing"],
    ["S03E01", "Sheepstealer"],
  ]) {
    const d = db.dragon(entity);
    const state = dragonState(db, d, episode);
    if (state.active)
      rows.push({
        episode,
        type: "dragon",
        entity,
        before: "Unclaimed",
        after: state.rider,
        people: [state.rider],
        sides: [],
        pages: [entity, article(episode)],
        evidence: "New rider bond.",
      });
  }
  return rows;
}
function families(db: Catalog) {
  const rows: Change[] = [];
  for (const r of scenes) {
    if (!r.familyChange) continue;
    const people = db.names(r.people);
    rows.push({
      episode: r.episode,
      type: "family",
      entity: people.join(" / "),
      before: "Unknown",
      after: r.event,
      people,
      sides: [],
      pages: [article(r.episode)],
      evidence: "Family event shown in the episode.",
    });
  }
  return rows;
}
export function changes(db: Catalog) {
  const rows: Change[] = [
    ...offices(),
    ...territories(),
    ...dragons(db),
    ...families(db),
  ];
  for (const r of switches())
    rows.push({
      episode: r.episode,
      type: "allegiance",
      entity: r.name,
      before: r.before,
      after: r.side,
      sides: [r.before, r.side],
      people: [r.name],
      pages: [article(r.episode), r.page],
      evidence: r.evidence,
    });
  for (const b of battles)
    rows.push({
      episode: battleDisclosure(b.episodes),
      type: "military",
      entity: b.name,
      before: "Unknown",
      after: b.outcome,
      evidence: "Result through " + b.episodes + ".",
      people: b.forces.flatMap((f) => f.leaders),
      sides: b.forces.map((f) => f.side),
      pages: [article(battleDisclosure(b.episodes)), b.page],
    });
  return rows.sort((a, b) => a.episode.localeCompare(b.episode));
}
export function involves(row: Change, side: string) {
  return (
    row.sides.some((s) => factionKey(s) === side) ||
    row.people.some(
      (name) =>
        affiliation(name, { at: row.episode, detail: "simple", depth: 2 }) ===
        side,
    )
  );
}
