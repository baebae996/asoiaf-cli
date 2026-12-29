import { place } from "./places.js";
const records: Record<string, [string, string, string, string]> = {
  Harrenhal: [
    "North shore of the Gods Eye",
    "Central Riverlands",
    "Vast but damaged walls",
    "A rallying point for river lords, difficult to fully garrison.",
  ],
  Tumbleton: [
    "Northern Reach",
    "Approach to King's Landing from the Reach",
    "Town and castle",
    "An army advancing from the Reach can threaten the capital from here.",
  ],
  Oldtown: [
    "Honeywine estuary",
    "Harbor on the Sunset Sea",
    "The Hightower",
    "A maritime supply base for House Hightower.",
  ],
  Dragonstone: [
    "Volcanic island",
    "Sea lanes into Blackwater Bay",
    "Island fortress",
    "A base for dragons and naval operations near the capital.",
  ],
  "King's Landing": [
    "Blackwater Rush estuary",
    "Harbor and major roads",
    "City walls and Red Keep",
    "Seat of the Iron Throne, dependent on supply lines.",
  ],
  Driftmark: [
    "Island in Blackwater Bay",
    "Approach to the Gullet",
    "Island strongholds",
    "Base of the Velaryon fleet.",
  ],
  "The Gullet": [
    "Narrow sea passage",
    "Entrance to Blackwater Bay",
    "Maritime chokepoint",
    "A blockade can interrupt seaborne supplies to the capital.",
  ],
  "Rook's Rest": [
    "Coastal Crownlands",
    "Across the bay from Dragonstone",
    "Small coastal castle",
    "Threatening a nearby ally can draw out dragonriders.",
  ],
  Riverrun: [
    "Confluence of the Red Fork and Tumblestone",
    "River crossings",
    "Water protects the castle",
    "Seat of the Tullys and a center of Riverlands power.",
  ],
  "The Twins": [
    "Green Fork",
    "Bridge crossing",
    "Fortresses on both banks",
    "Controls passage across the river.",
  ],
  "Storm's End": [
    "Cliffs over Shipbreaker Bay",
    "Stormlands coast",
    "Heavy curtain wall",
    "Seat of House Baratheon and a regional stronghold.",
  ],
};
export function assessment(name: string) {
  const p = place(name);
  const row = records[p.name];
  if (!row) throw Error("No strategic assessment for " + p.name);
  const [terrain, access, defenses, importance] = row;
  return { name: p.name, terrain, access, defenses, importance };
}
export function importance(name: string) {
  return records[name]?.[3];
}
