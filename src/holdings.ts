import type { Event } from "./timeline.js";
function held(
  episode: string,
  side: string,
  holder: string,
  evidence: string,
  page: string,
): Event {
  return { episode, side, holder, evidence, page };
}
export const holdings: Record<string, Event[]> = {
  Harrenhal: [
    held(
      "S02E03",
      "black",
      "Daemon Targaryen",
      "Simon Strong yields the castle to Daemon.",
      "Taking of Harrenhal",
    ),
  ],
  "King's Landing": [
    held(
      "S01E09",
      "green",
      "Green Council",
      "The council installs Aegon in the capital.",
      "The Green Council",
    ),
    held(
      "S03E02",
      "black",
      "Rhaenyra Targaryen",
      "Rhaenyra takes the capital.",
      "Fall of King's Landing",
    ),
  ],
  Dragonstone: [
    held(
      "S01E10",
      "black",
      "Rhaenyra Targaryen",
      "Rhaenyra convenes her council here.",
      "The Black Queen",
    ),
  ],
  Oldtown: [
    held(
      "S02E08",
      "green",
      "House Hightower",
      "The Hightower host marches from its seat for Aegon.",
      "The Queen Who Ever Was",
    ),
  ],
  Tumbleton: [
    held(
      "S03E04",
      "green",
      "Ormund Hightower",
      "The Hightower host occupies the town.",
      "Fall of Tumbleton",
    ),
  ],
  Duskendale: [
    held(
      "S02E04",
      "green",
      "Criston Cole",
      "Cole's host takes the town.",
      "Sack of Duskendale",
    ),
  ],
};
