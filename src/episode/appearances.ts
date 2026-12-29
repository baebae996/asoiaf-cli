import type { Person } from "../core/types.js";
import { scenes } from "./indexed.js";

export const modes = ["present", "flashback", "vision", "voice", "all"];
type Appearance = {
  episode: string;
  type: "present" | "flashback" | "vision" | "voice";
  location: string;
  event: string;
  page?: string;
};
// A person can be in the main story and in a vision or narration in one episode.
const special: Record<string, Appearance[]> = {
  rhaenyra: [
    {
      episode: "S01E01",
      type: "voice",
      location: "Unknown",
      event: "Narrates the Great Council prologue",
      page: "https://www.radiotimes.com/tv/fantasy/house-of-the-dragon-voiceover/",
    },
    {
      episode: "S02E03",
      type: "vision",
      location: "Harrenhal",
      event: "Daemon sees a younger Rhaenyra",
    },
  ],
  viserys: ["S02E06", "S02E07"].map((episode) => ({
    episode,
    type: "vision",
    location: "Harrenhal",
    event: "Viserys in Daemon's vision",
  })),
  laena: [
    {
      episode: "S02E04",
      type: "vision",
      location: "Harrenhal",
      event: "Laena in Daemon's vision",
    },
  ],
  alyssa: [
    {
      episode: "S02E05",
      type: "vision",
      location: "Harrenhal",
      event: "Daemon sees his mother",
    },
  ],
  rhaena: [
    {
      episode: "S03E02",
      type: "present",
      location: "The Vale",
      event: "Rhaena returns with Sheepstealer",
    },
  ],
};
export function appearances(person: Person, before: string) {
  const rows: Appearance[] = [];
  for (const r of scenes) {
    if (r.episode >= before || !r.people.includes(person.id)) continue;
    const type =
      r.event === "Great Council selects Viserys" ? "flashback" : "present";
    rows.push({
      episode: r.episode,
      type,
      event: r.event,
      location: r.location,
    });
  }
  rows.push(...(special[person.id] ?? []).filter((r) => r.episode < before));
  return rows.sort((a, b) => b.episode.localeCompare(a.episode));
}
