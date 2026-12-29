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
    held(
      "S03E02",
      "green",
      "Aemond Targaryen",
      "Aemond reclaims the castle with Vhagar.",
      "Retaking of Harrenhal",
    ),
    held(
      "S03E04",
      "Unknown",
      "Unknown",
      "Cole finds the castle largely deserted. Continued military control is unclear.",
      "Gwayne Hightower",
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
      "S03E03",
      "green",
      "Ormund Hightower",
      "The Hightower host occupies the town.",
      "Fall of Tumbleton",
    ),
    held(
      "S03E08",
      "green",
      "Surviving Green forces",
      "The remaining garrison retains the town.",
      "Battle of Tumbleton",
    ),
  ],
  Duskendale: [
    held(
      "S02E04",
      "green",
      "Cole’s host",
      "Cole's host takes the town.",
      "Sack of Duskendale",
    ),
  ],
};
