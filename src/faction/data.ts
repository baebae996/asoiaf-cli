import { find, normalize } from "../core/catalog.js";
export const factions = [
  {
    name: "black",
    aliases: ["blacks", "The Blacks"],
    page: "Blacks",
    goal: "Support Rhaenyra's claim to the Iron Throne.",
  },
  {
    name: "green",
    aliases: ["greens", "The Greens"],
    page: "Greens",
    goal: "Support Aegon's claim to the Iron Throne.",
  },
  {
    name: "triarchy",
    aliases: ["Three Daughters", "The Triarchy"],
    page: "Triarchy",
    goal: "Protect the interests of Lys, Myr and Tyrosh in the Narrow Sea.",
  },
];
export const faction = (name: string) => find(factions, name);

// Normalize known aliases without fuzzy-matching free-form labels such as
// "divided" or battle-specific coalitions.
export function factionKey(input?: string) {
  if (!input) return undefined;
  const key = normalize(input);
  return (
    factions.find((f) =>
      [f.name, ...f.aliases].some((n) => normalize(n) === key),
    )?.name ?? key
  );
}
