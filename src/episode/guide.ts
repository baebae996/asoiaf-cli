import { episodeKey } from "../core/episode.js";
import { metadata } from "./metadata.js";

export const credit =
  "Episode metadata adapted from TVmaze (CC BY-SA 4.0). See DATA.md.";
export const guide = (key: string) => {
  const id = episodeKey(key);
  const row = metadata.find((e) => e.episode === id);
  if (!row) throw Error("Episode metadata unavailable");
  return row;
};
export function article(key: string) {
  const s = Number(key.slice(1, 3)),
    e = Number(key.slice(-2));
  if (key === "S01E10")
    return "https://www.radiotimes.com/tv/fantasy/house-dragon-episode-10-recap-rhaenyra-black-queen/";
  const page =
    key === "S02E08"
      ? "season-2-finale"
      : `season-${s}-episode-${e}${s === 3 ? "-explained" : ""}`;
  return "https://www.sky.com/watch/house-of-the-dragon/" + page;
}
// Short editorial topic labels, independent of the broadcaster's synopsis.
const topics: Record<string, string> = {
  S01E01: "Viserys revisits the succession.",
  S01E02: "A disputed dragon egg and a royal marriage decision.",
  S01E03: "A royal hunt coincides with the Stepstones campaign.",
  S01E04: "A night in the capital raises questions at court.",
  S01E05: "Two houses arrange a royal wedding.",
  S01E06: "The next generation faces scrutiny at court.",
  S01E07: "A funeral brings rival branches to Driftmark.",
  S01E08: "A petition brings the Driftmark succession to court.",
  S01E09: "The council prepares a transfer of power.",
  S01E10: "Dragonstone seeks the support of sworn houses.",
  S02E01: "Both courts weigh the cost of retaliation.",
  S02E02: "The two courts deal with the fallout of an assassination.",
  S02E03: "The dispute spreads through the Riverlands.",
  S02E04: "Cole draws dragonriders to Rook's Rest.",
  S02E05: "A regency debate follows the battle.",
  S02E06: "The blockade strains the capital as Dragonstone seeks riders.",
  S02E07: "New candidates approach the dragons.",
  S02E08: "Rival alliances take shape before the fleets meet.",
  S03E01: "The fleets clash in the Gullet.",
  S03E02: "The aftermath of the naval battle shifts attention to the capital.",
  S03E03: "A new court faces its first decisions.",
  S03E04: "The Hightower army reaches Tumbleton.",
  S03E05: "Unrest challenges the crown in the capital.",
  S03E06: "Cole faces an ambush in the Riverlands.",
  S03E07: "Rhaenyra seeks answers from Helaena.",
  S03E08: "Rival forces converge on Tumbleton.",
};
export function overview(e: (typeof metadata)[number], detail: boolean) {
  const { episode, title, airdate, minutes, directors, writers } = e;
  return {
    episode,
    title,
    airdate,
    minutes,
    ...(detail
      ? { directors, writers, summary: topics[episode] ?? "Unknown" }
      : {}),
  };
}
