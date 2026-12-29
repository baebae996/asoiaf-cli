import { factionKey } from "../faction/data.js";
import { normalize, NoMatch, UnavailableInCanon } from "../core/catalog.js";
import type { Flags } from "../core/options.js";
import { windowFor, overlaps, seasons } from "../core/episode.js";
import { timed } from "../core/snapshot.js";
import type { Command } from "commander";
import { council, institution, offices, sharedOffices } from "./directory.js";
import { service, type Side, type Service } from "./appointments.js";
export function period(c: Command) {
  timed(c);
  c.option(
    "--season <number>",
    "Any service during season " + seasons.join(", "),
  ).option("--history", "Include earlier records through the cutoff");
}
export function sideOf(value?: string): Side | undefined {
  if (!value) return;
  if (factionKey(value) === "green") return "Greens";
  if (factionKey(value) === "black") return "Blacks";
  throw Error("Expected greens or blacks");
}
export function records(o: Flags) {
  const { start, end } = windowFor(o),
    side = sideOf(o.faction);
  return service
    .filter(
      (r) =>
        overlaps(r.first, r.through, { start, end }) &&
        (o.history || o.season || (!r.duringOnly && r.released !== end)) &&
        (o.history || r.status !== "nominated"),
    )
    .map((r) => {
      // Do not backdate allegiance into Viserys's reign.
      return {
        ...r,
        side:
          r.side === "Greens" && end < "S01E09" ? ("Unknown" as const) : r.side,
        ...(r.side === "Greens" && r.first < "S01E09" && end >= "S01E09"
          ? { factionSince: "S01E09" }
          : {}),
        councilFrom:
          r.councilFrom && end < r.councilFrom ? "Unknown" : r.councilFrom,
        released: r.released && r.released <= end ? r.released : undefined,
      };
    })
    .filter((r) => !side || r.side === side)
    .sort((a, b) => a.first.localeCompare(b.first));
}
export function groupsFor(r: Service) {
  if (r.group) return [r.group];
  if (r.councilFrom === "Unknown") return [];
  if (
    r.status === "nominated" ||
    r.status === "vacant" ||
    r.status === "unknown"
  )
    return [];
  return institution(r.role).groups;
}
export function detail(r: Service, o: Flags) {
  return {
    status: r.status,
    faction: r.side,
    firstEvidence: r.first,
    ...(r.factionSince ? { factionSince: r.factionSince } : {}),
    ...(r.continued ? { continuation: true } : {}),
    ...(o.history || o.detail === "detailed"
      ? {
          appointed: r.appointed ?? "Unknown",
          ...(r.released ? { left: r.released } : {}),
          ...(o.detail === "detailed" && r.evidence
            ? { evidence: r.evidence }
            : {}),
        }
      : {}),
  };
}
export function scopeNote(o: Flags) {
  const { start, end } = windowFor(o);
  return (
    (start === end ? "As of " + end : start + " through " + end) +
    ". Partial coverage. First evidence may differ from appointment."
  );
}

// Resolve aliases here so member lists and character filters agree.
export function membershipRecords(name: string, o: Flags) {
  const org = institution(name, "organization");
  if (org.coverage === "introduction")
    throw Error("Introduction only. Use institution info.");
  const alias = normalize(name);
  const implied =
    alias === "black council"
      ? "Blacks"
      : alias === "green council"
        ? "Greens"
        : undefined;
  if (
    org.name === council &&
    ![normalize(council), ...org.aliases.map(normalize)].includes(alias)
  )
    throw Error("Specify Small Council, Black Council or Green Council");
  if (implied && o.faction && sideOf(o.faction) !== implied)
    throw Error("Conflicting council and faction");
  return records({ ...o, faction: implied ?? o.faction }).filter((r) =>
    groupsFor(r).includes(org.name),
  );
}

export function officeRecords(name: string, o: Flags) {
  const roles = offices(name);
  if (roles.some((role) => institution(role).coverage === "introduction"))
    throw Error("Introduction only. Use institution info.");
  return { roles, rows: records(o).filter((r) => roles.includes(r.role)) };
}

// Undefined means a personal title. An empty set is a recognized office
// or organization with no evidence in this window.
export function titleRecords(name: string, o: Flags, personal: boolean) {
  const filters = { ...o, history: !o.at };
  if (!sharedOffices(name)) {
    if (personal) return;
    let e;
    try {
      e = institution(name);
    } catch (error) {
      if (error instanceof NoMatch || error instanceof UnavailableInCanon)
        return;
      throw error;
    }
    if (e.kind === "membership") return membershipRecords(council, filters);
    if (e.kind === "organization") return membershipRecords(name, filters);
  }
  return officeRecords(name, filters).rows.filter(
    (r) => r.status === "appointed" || r.status === "acting",
  );
}
