import { scene } from "./events.js";
import { scenes } from "./indexed.js";

// Participants and locations belong to the later conversation. The original
// event is a backward link, never an index of future mentions on an early hit.
function mention(
  original: string,
  episode: string,
  location: string,
  people: string[],
  label: string,
) {
  const origin = scenes.find((r) => r.event === original);
  if (!origin || origin.episode >= episode)
    throw Error("Invalid reference to " + original);
  return {
    ...scene(episode, origin.threads[0], origin.type, location, people, label, [
      original,
      ...origin.aliases,
    ]),
    origin,
  };
}
export const mentions = [
  mention(
    "Lords swear fealty to Rhaenyra",
    "S01E10",
    "Storm's End",
    ["luke", "borros"],
    "Luke's message recalls the oath of Borros's father",
  ),
  mention(
    "Vhagar kills Arrax and Luke",
    "S02E01",
    "The Wall",
    ["jace", "cregan"],
    "Jace receives news of Luke's death",
  ),
  mention(
    "Viserys speaks of the prophecy before his death",
    "S02E03",
    "King's Landing",
    ["rhaenyra", "alicent"],
    "Alicent recalls Viserys's last words about Aegon",
  ),
  mention(
    "Lords swear fealty to Rhaenyra",
    "S02E07",
    "Harrenhal",
    ["oscar", "daemon"],
    "Oscar reaffirms his family's oath to Rhaenyra",
  ),
  mention(
    "Daemon sees a vision at the weirwood",
    "S03E02",
    "Dragonstone",
    ["daemon", "rhaenyra"],
    "Daemon describes the vision to Rhaenyra",
  ),
];
