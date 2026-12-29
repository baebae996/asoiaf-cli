import { find, normalize } from "../core/catalog.js";
import { faction } from "../faction/data.js";
function force(
  side: string,
  leaders = "",
  houses = "",
  dragons = "",
  others = "",
) {
  const split = (s: string) => (s ? s.split("|") : []);
  return {
    side,
    leaders: split(leaders),
    houses: split(houses).map((h) => "House " + h),
    dragons: split(dragons),
    others: split(others),
  };
}
function battle(
  name: string,
  aliases: string[],
  episodes: string,
  location: string,
  region: string,
  types: string,
  goal: string,
  outcome: string,
  forces: ReturnType<typeof force>[],
  page = name,
) {
  return {
    name,
    aliases,
    episodes,
    location,
    region,
    types: types.split(" "),
    goal,
    outcome,
    forces,
    page,
  };
}
export const battles = [
  battle(
    "Battle of Bloodstone",
    ["Siege of Bloodstone", "Bloodstone", "Stepstones"],
    "S01E02–03",
    "Bloodstone",
    "Stepstones",
    "naval land dragon siege",
    "Break the Triarchy's hold on shipping lanes.",
    "The Velaryon alliance defeats the Crabfeeder's forces.",
    [
      force(
        "Velaryon alliance",
        "Daemon Targaryen|Corlys Velaryon|Vaemond Velaryon|Laenor Velaryon|Joffrey Lonmouth",
        "Velaryon|Bar Emmon|Celtigar|Staunton|Sunglass",
        "Caraxes|Seasmoke",
      ),
      force("triarchy", "Craghas Drahar"),
    ],
    "Siege of Bloodstone",
  ),
  battle(
    "Fight above Shipbreaker Bay",
    ["Shipbreaker Bay", "Battle over Shipbreaker Bay"],
    "S01E10",
    "Shipbreaker Bay",
    "Stormlands",
    "dragon",
    "Aemond pursues Lucerys after their encounter at Storm's End.",
    "Vhagar kills Arrax and Lucerys.",
    [
      force("black", "Lucerys Velaryon", "", "Arrax"),
      force("green", "Aemond Targaryen", "", "Vhagar"),
    ],
  ),
  battle(
    "Battle of the Burning Mill",
    ["Burning Mill", "Battle at the Burning Mill"],
    "S02E03",
    "Burning Mill",
    "Riverlands",
    "land",
    "A border feud escalates amid rival royal claims.",
    "Both houses sustain heavy losses.",
    [
      force("black", "Samwell Blackwood", "Blackwood", "", "Davos Blackwood"),
      force("green", "Amos Bracken", "Bracken", "", "Aeron Bracken"),
    ],
    "Battle at the Burning Mill",
  ),
  battle(
    "Taking of Harrenhal",
    ["Daemon's Taking of Harrenhal", "Harrenhal"],
    "S02E03",
    "Harrenhal",
    "Riverlands",
    "occupation",
    "Secure a base to assemble the river lords.",
    "Simon Strong yields the castle to Daemon.",
    [
      force("black", "Daemon Targaryen", "", "Caraxes"),
      force("green", "Simon Strong", "Strong"),
    ],
  ),
  battle(
    "Sack of Duskendale",
    ["Duskendale"],
    "S02E04",
    "Duskendale",
    "Crownlands",
    "siege raid",
    "Cole moves against a coastal supporter of Rhaenyra.",
    "Cole takes the town and executes Lord Darklyn.",
    [
      force("green", "Criston Cole|Gwayne Hightower"),
      force("black", "Gunthor Darklyn", "Darklyn"),
    ],
  ),
  battle(
    "Battle of Rook's Rest",
    ["Rook's Rest", "Battle at Rook's Rest"],
    "S02E04",
    "Rook's Rest",
    "Crownlands",
    "siege dragon land",
    "Cole attacks a coastal castle to draw out a dragon.",
    "The Greens take the castle at great cost. Meleys and Rhaenys fall.",
    [
      force("black", "Rhaenys Targaryen|Simon Staunton", "Staunton", "Meleys"),
      force(
        "green",
        "Criston Cole|Aemond Targaryen|Aegon II Targaryen|Gwayne Hightower",
        "",
        "Vhagar|Sunfyre",
      ),
    ],
    "Battle at Rook's Rest",
  ),
  battle(
    "Battle of the Gullet",
    ["Gullet", "The Gullet"],
    "S03E01–02",
    "The Gullet",
    "Crownlands",
    "naval raid dragon",
    "Break the Velaryon blockade of King's Landing.",
    "The Blacks hold off the fleet but suffer severe losses on Driftmark and lose Jacaerys.",
    [
      force(
        "black",
        "Corlys Velaryon|Jacaerys Velaryon|Baela Targaryen|Alyn of Hull",
        "Velaryon|Targaryen",
        "Vermax|Moondancer|Seasmoke|Silverwing|Vermithor",
        "Addam of Hull|Ulf White|Hugh Hammer",
      ),
      force("green", "Tyland Lannister", "Lannister"),
      force("triarchy", "Sharako Lohar"),
      force("independent", "Rhaena Targaryen", "", "Sheepstealer"),
    ],
  ),
  battle(
    "Battle by the Lakeshore",
    ["Fishfeed", "The Fishfeed", "Lakeshore"],
    "S03E01–02",
    "Gods Eye",
    "Riverlands",
    "land",
    "Confront the westermen advancing through the Riverlands.",
    "The river lords and northmen defeat the western host. Reported off screen.",
    [
      force(
        "black",
        "Daemon Targaryen|Oscar Tully|Roderick Dustin|Alysanne Blackwood",
        "Tully|Blackwood|Bracken|Mallister|Frey|Darry|Piper|Mooton|Vance|Stark|Dustin",
        "Caraxes",
      ),
      force("green", "Humfrey Lefford", "Lannister|Lefford"),
    ],
  ),
  battle(
    "Fall of King's Landing",
    ["King's Landing"],
    "S03E02",
    "King's Landing",
    "Crownlands",
    "occupation dragon",
    "Take the capital and the Iron Throne.",
    "Rhaenyra takes the capital with support from the City Watch.",
    [
      force(
        "black",
        "Rhaenyra Targaryen|Daemon Targaryen|Luthor Largent",
        "Targaryen",
        "Syrax|Caraxes|Vermithor|Silverwing",
        "Hugh Hammer|Ulf White",
      ),
      force(
        "green",
        "Alicent Hightower|Helaena Targaryen|Jasper Wylde|Rickard Thorne",
        "Hightower|Targaryen",
      ),
    ],
  ),
  battle(
    "Occupation of Tumbleton",
    ["Fall of Tumbleton", "Tumbleton", "S03E03", "S03E04"],
    "S03E03–04",
    "Tumbleton",
    "Reach",
    "occupation",
    "Establish a Hightower foothold on the approach to the capital.",
    "Ormund occupies the town and puts its people to work fortifying it.",
    [
      force(
        "green",
        "Ormund Hightower",
        "Hightower|Roxton|Peake|Fossoway|Florent",
      ),
      force("black", "Glendon Footly|Sharis Footly", "Footly"),
    ],
    "Fall of Tumbleton",
  ),
  battle(
    "Butcher's Ball",
    ["The Butcher's Ball"],
    "S03E06",
    "South of the Gods Eye",
    "Riverlands",
    "land raid",
    "Intercept Cole's column after repeated harassment.",
    "The river lords and northmen destroy Cole's force.",
    [
      force(
        "black",
        "Oscar Tully|Roderick Dustin|Alysanne Blackwood",
        "Tully|Blackwood|Bracken|Darry|Frey|Mallister|Mooton|Piper|Vance|Stark|Dustin",
      ),
      force(
        "green",
        "Criston Cole|Edgar",
        "Targaryen|Hightower|Cole|Darklyn|Rosby|Stokeworth",
      ),
    ],
  ),
  battle(
    "First Battle of Tumbleton",
    ["Battle of Tumbleton", "Tumbleton", "S03E08"],
    "S03E08",
    "Tumbleton",
    "Reach",
    "land siege dragon",
    "Retake the town from the Hightower army.",
    "Both armies are badly damaged. The surviving Greens retain the town. Gwayne reported 20,000 attackers before the battle.",
    [
      force(
        "black",
        "Daemon Targaryen|Oscar Tully|Roderick Dustin|Alysanne Blackwood|Garibald Grey",
        "Tully|Blackwood|Bracken|Darry|Frey|Mallister|Piper|Vance|Stark|Dustin",
        "Caraxes",
        "Hugh Hammer",
      ),
      force(
        "green",
        "Ormund Hightower|Jon Roxton",
        "Hightower|Roxton|Peake|Fossoway|Florent",
        "",
        "Gwayne Hightower|Daeron Targaryen",
      ),
      force("independent", "Ulf White", "", "Silverwing"),
    ],
    "Battle of Tumbleton",
  ),
];
export function action(name: string) {
  if (normalize(name) === "tumbleton")
    throw Error(
      "Choose Occupation of Tumbleton (S03E03–04) or First Battle of Tumbleton (S03E08)",
    );
  return find(battles, name);
}
export function sideFilter(name?: string) {
  if (!name) return;
  return (
    ["independent", "Velaryon alliance"].find(
      (s) => normalize(s) === normalize(name),
    ) ?? faction(name).name
  );
}
export function brief(b: (typeof battles)[number]) {
  return {
    name: b.name,
    episodes: b.episodes,
    location: b.location,
    region: b.region,
    types: b.types,
  };
}

// A multi-episode entry may include details shown only at the end of its span.
export function battleDisclosure(episodes: string) {
  const [start, last] = episodes.split("–");
  return last ? start.slice(0, 4) + last : start;
}
