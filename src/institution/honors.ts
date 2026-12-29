import { normalize } from "../core/catalog.js";
import type { Person } from "../core/types.js";
import type { Flags } from "../core/options.js";
import { directory } from "./directory.js";
import { windowFor, overlaps } from "../core/episode.js";
import { service } from "./appointments.js";
// Only dated attestations can participate in snapshots. Unbounded legacy
// labels are useful for a lifetime index but not for an as-of query.
const dated = [
  ["criston", "Ser", "S01E01", "S03E05"],
  ["otto", "Ser", "S01E01", "S02E02"],
  ["daemon", "Prince", "S01E01", "S03E08"],
  ["daemon", "Prince Consort", "S01E10", "S03E08"],
  ["rhaenyra", "Princess of Dragonstone", "S01E01", "S01E09"],
  ["rhaenyra", "Queen", "S01E10", "S03E08"],
  ["aegon", "Prince", "S01E03", "S01E08"],
  ["aegon", "King", "S01E09", "S03E08"],
  ["viserys", "King", "S01E01", "S01E07"],
  ["alicent", "Queen", "S01E03", "S01E08"],
  ["alicent", "Queen Dowager", "S01E09", "S03E08"],
  ["aemond", "Prince", "S01E06", "S02E08"],
  ["corlys", "Lord of the Tides", "S01E01", "S03E04"],
];
export function honors(p: Person, o: Flags) {
  const { start, end } = windowFor(o);
  const names = dated
    .filter(([id, , a, b]) => id === p.id && overlaps(a, b, { start, end }))
    .map(([, name]) => name);
  if (!o.at && !o.season && o.history)
    names.push(
      ...(p.titles ?? []).filter((t) => !directory.some((e) => e.name === t)),
    );
  return [...new Set(names)];
}

// A profile is a career index. Only dated queries establish simultaneity.
export function profileTitles(p: Person) {
  const offices = service.filter(
    (r) =>
      r.person === p.name &&
      !r.group &&
      (r.status === "appointed" || r.status === "acting"),
  );
  const labels = offices.map((r) =>
    r.status === "acting" ? "Acting " + r.role : r.role,
  );
  return [
    ...new Set([
      ...(p.titles ?? []),
      ...dated.filter(([id]) => id === p.id).map(([, title]) => title),
      ...labels,
    ]),
  ];
}

export function isPersonalTitle(people: Person[], query: string) {
  return (
    dated.some(([, name]) => normalize(name) === query) ||
    people.some((p) =>
      p.titles?.some(
        (t) => normalize(t) === query && !directory.some((e) => e.name === t),
      ),
    )
  );
}
