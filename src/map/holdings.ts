import type { Event } from "../core/snapshot.js";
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
      "S02E01",
      "green",
      "House Hightower",
      "Ormund musters the Hightower host in Oldtown for Aegon.",
      "House Hightower/House of the Dragon",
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
      "Surviving Green forces (nominal)",
      "Only nominal control remains after the battle.",
      "Battle of Tumbleton",
    ),
  ],
  "Rook's Rest": [
    held(
      "S02E03",
      "black",
      "House Staunton",
      "Simon Staunton seeks leave from the Black Council to fortify his seat.",
      "Simon Staunton",
    ),
    held(
      "S02E04",
      "green",
      "Green garrison",
      "Cole's forces capture the castle.",
      "Battle at Rook's Rest",
    ),
    held(
      "S03E04",
      "Unknown",
      "Janos",
      "The neglected garrison is now a refugee camp under Janos. Its political allegiance is unclear.",
      "Retaking of Rook's Rest",
    ),
    held(
      "S03E07",
      "Unknown",
      "Unknown",
      "The clash in the woods does not establish a new garrison. The castle is reported undefended.",
      "Retaking of Rook's Rest",
    ),
  ],
  Duskendale: [
    held(
      "S01E10",
      "black",
      "House Darklyn",
      "Gunthor Darklyn declares for Rhaenyra from his seat at Duskendale.",
      "House Darklyn",
    ),
    held(
      "S02E04",
      "green",
      "Green forces",
      "Cole's host takes the town.",
      "Sack of Duskendale",
    ),
  ],
};
