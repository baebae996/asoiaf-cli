import { find } from "./catalog.js";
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
