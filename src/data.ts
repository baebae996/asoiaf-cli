export type Canon = "show" | "book";
export interface Person {
  location?: string;
  biography?: string;
  id: string;
  name: string;
  gender: string;
  house?: string;
  parents?: string[];
  partners?: string[];
  faction?: string;
  titles?: string[];
  aliases?: string[];
  page: string;
  actors?: string[];
  episodes?: string[];
  birth?: number;
  age?: number;
  ageSeason?: number;
}
export interface House {
  name: string;
  region: string;
  seat: string;
  liege: string;
  words: string;
  arms: string;
  heads: string[];
  faction: string;
  wealth: string;
  branches?: string[];
  lands?: Record<string, string[]>;
  root?: string;
}
function house(
  name: string,
  region: string,
  seat: string,
  liege: string,
  words: string,
  arms: string,
  heads: string[],
  faction = "Unknown",
  wealth = "Unknown",
  extra: Partial<House> = {},
): House {
  return {
    name,
    region,
    seat,
    liege,
    words,
    arms,
    heads,
    faction,
    wealth,
    ...extra,
  };
}
export const houses = [
  house(
    "Targaryen",
    "Crownlands",
    "Red Keep",
    "Iron Throne",
    "Fire and Blood",
    "Three-headed red dragon on black",
    ["jae", "viserys"],
    "Divided",
    "Crown revenues",
    {
      root: "jae",
      lands: { castle: ["Dragonstone"], city: ["King’s Landing"] },
    },
  ),
  house(
    "Hightower",
    "Reach",
    "The Hightower",
    "Tyrell",
    "We Light the Way",
    "White tower crowned with flame",
    ["hobert", "ormund"],
    "green",
    "Port trade in Oldtown",
    { lands: { city: ["Oldtown"], port: ["Oldtown"] } },
  ),
  house(
    "Velaryon",
    "Crownlands",
    "High Tide",
    "Targaryen",
    "The Old, the True, the Brave",
    "Silver seahorse on sea green",
    ["corlys"],
    "black",
    "Sea trade and the voyages of Corlys",
    { lands: { estate: ["Driftmark"], port: ["Spicetown", "Hull"] } },
  ),
  house(
    "Tyrell",
    "Reach",
    "Highgarden",
    "Iron Throne",
    "Growing Strong",
    "Golden rose on green",
    ["ottoTyrell"],
    "neutral",
    "Agriculture and trade",
  ),
  house(
    "Stark",
    "North",
    "Winterfell",
    "Iron Throne",
    "Winter Is Coming",
    "Grey direwolf on white",
    ["cregan"],
    "black",
    "Unknown",
    { branches: ["Karstark"] },
  ),
  house(
    "Karstark",
    "North",
    "Karhold",
    "Stark",
    "The Sun of Winter",
    "White sunburst on black",
    [],
  ),
  house(
    "Lannister",
    "Westerlands",
    "Casterly Rock",
    "Iron Throne",
    "Hear Me Roar!",
    "Golden lion on crimson",
    ["jason"],
    "green",
    "Gold mines",
    { branches: ["Lannister of Lannisport"] },
  ),
  house(
    "Baratheon",
    "Stormlands",
    "Storm’s End",
    "Iron Throne",
    "Ours Is the Fury",
    "Black stag on gold",
    ["borros"],
    "green",
  ),
  house(
    "Arryn",
    "Vale",
    "The Eyrie",
    "Iron Throne",
    "As High as Honor",
    "Falcon and moon on blue",
    ["jeyne"],
    "black",
  ),
  house(
    "Royce",
    "Vale",
    "Runestone",
    "Arryn",
    "We Remember",
    "Studs and runes on bronze",
    ["rhea"],
  ),
  house(
    "Cole",
    "Stormlands",
    "Unknown",
    "Dondarrion",
    "Unknown",
    "Three black balls on red",
    [],
  ),
  house(
    "Strong",
    "Riverlands",
    "Harrenhal",
    "Tully",
    "Unknown",
    "Three rivers on white",
    ["lyonel", "larys"],
    "Divided",
  ),
  house(
    "Tully",
    "Riverlands",
    "Riverrun",
    "Iron Throne",
    "Family, Duty, Honor",
    "Silver trout on red and blue",
    ["grover", "oscar"],
    "black",
  ),
  house(
    "Blackwood",
    "Riverlands",
    "Raventree Hall",
    "Tully",
    "Unknown",
    "Ravens around a weirwood",
    [],
    "black",
  ),
  house(
    "Florent",
    "Reach",
    "Brightwater Keep",
    "Tyrell",
    "Unknown",
    "Fox and blue flowers",
    [],
  ),
  house(
    "Beesbury",
    "Reach",
    "Honeyholt",
    "Hightower",
    "Beware Our Sting",
    "Beehives and black pales",
    ["lyman"],
    "black",
  ),
  house(
    "Bulwer",
    "Reach",
    "Blackcrown",
    "Hightower",
    "Death Before Disgrace",
    "Bull skull",
    [],
  ),
  house(
    "Redwyne",
    "Reach",
    "The Arbor",
    "Tyrell",
    "Unknown",
    "Grapes on blue",
    [],
    "Unknown",
    "Wine",
  ),
  house(
    "Caswell",
    "Reach",
    "Bitterbridge",
    "Tyrell",
    "Unknown",
    "A centaur with a bow",
    [],
    "black",
  ),
  house(
    "Greyjoy",
    "Iron Islands",
    "Pyke",
    "Iron Throne",
    "We Do Not Sow",
    "Golden kraken on black",
    [],
    "black",
  ),
  house(
    "Bracken",
    "Riverlands",
    "Stone Hedge",
    "Tully",
    "Unknown",
    "Red stallion on gold",
    [],
    "green",
  ),
  house(
    "Dondarrion",
    "Stormlands",
    "Blackhaven",
    "Baratheon",
    "Unknown",
    "Purple lightning on black",
    [],
  ),
];
export interface Dragon {
  name: string;
  riders: string[];
  trait: string;
  size: string;
  faction: string;
  aliases: string[];
}
function dragon(
  name: string,
  riders: string[],
  trait: string,
  size = "Unknown",
  faction = "Unknown",
  aliases: string[] = [],
): Dragon {
  return { name, riders, trait, size, faction, aliases };
}
export const dragons = [
  dragon("Cannibal", [], "Wild dragon of Dragonstone", "Unknown", "Unknown", [
    "The Cannibal",
  ]),
  dragon("Grey Ghost", [], "Wild dragon of Dragonstone", "Unknown", "Unknown", [
    "Gray Ghost",
  ]),
  dragon(
    "Vhagar",
    ["visenya", "baelon", "laena", "aemond"],
    "Massive, weathered silhouette",
    "Largest living dragon at the start of the Dance",
    "green",
    ["Queen of All Dragons"],
  ),
  dragon(
    "Balerion",
    ["daenys", "aegon1", "maegor", "viserys"],
    "Enormous black dragon",
    "Larger than Vhagar at his peak",
    "historical",
    ["The Black Dread"],
  ),
  dragon(
    "Caraxes",
    ["aemon", "daemon"],
    "Long, serpentine neck and red body",
    "Large",
    "black",
    ["The Blood Wyrm", "Blood Wyrm"],
  ),
  dragon(
    "Meleys",
    ["alyssa", "rhaenys"],
    "Red and notably swift",
    "Large",
    "black",
    ["The Red Queen"],
  ),
  dragon("Syrax", ["rhaenyra"], "Golden yellow body", "Large", "black"),
  dragon(
    "Sunfyre",
    ["aegon"],
    "Brilliant gold appearance",
    "Unknown",
    "green",
    ["Sunfyre the Golden"],
  ),
  dragon(
    "Dreamfyre",
    ["elderRhaena", "helaena"],
    "Pale blue dragon",
    "Large",
    "green",
  ),
  dragon(
    "Tessarion",
    ["daeron"],
    "Distinctive blue coloring",
    "Unknown",
    "green",
    ["The Blue Queen"],
  ),
  dragon(
    "Vermithor",
    ["jae", "hugh"],
    "Massive bronze dragon",
    "Second only to Vhagar at the start of the Dance",
    "black",
    ["The Bronze Fury"],
  ),
  dragon(
    "Silverwing",
    ["alysanne", "ulf"],
    "Silver coloring",
    "Large",
    "black",
  ),
  dragon("Seasmoke", ["laenor", "addam"], "Pale grey body", "Unknown", "black"),
  dragon("Moondancer", ["baela"], "Light and agile", "Small", "black"),
  dragon(
    "Vermax",
    ["jace"],
    "Young dragon raised on Dragonstone",
    "Unknown",
    "black",
  ),
  dragon("Arrax", ["luke"], "Pale, youthful appearance", "Small", "black"),
  dragon("Tyraxes", ["joff"], "Young dragon", "Small", "black"),
  dragon(
    "Stormcloud",
    ["aegon3"],
    "Young dragon bonded to Aegon the Younger",
    "Small",
    "black",
  ),
  dragon(
    "Quicksilver",
    ["aenys", "uncrowned"],
    "Shared by father and son in succession",
    "Unknown",
    "historical",
  ),
  dragon("Sheepstealer", ["rhaena"], "Known for hunting sheep", "Unknown"),
  dragon(
    "Meraxes",
    ["conquerorR"],
    "One of the three conquest dragons",
    "Large",
    "historical",
  ),
];
export const siblings = [
  ["hobert", "otto"],
  ["jason", "tyland"],
  ["corlys", "vaemond"],
];
export const events: [number, string[], string][] = [
  [
    101,
    ["jae", "viserys", "rhaenys"],
    "The Great Council at Harrenhal chooses Viserys as heir.",
  ],
  [103, ["viserys", "jae"], "Viserys succeeds Jaehaerys on the Iron Throne."],
  [
    112,
    ["viserys", "rhaenyra", "daemon", "otto"],
    "Viserys names Rhaenyra his heir ahead of Daemon.",
  ],
  [
    112,
    ["daemon", "corlys"],
    "Daemon and Corlys prepare to challenge the Triarchy in the Stepstones.",
  ],
  [
    112,
    ["alicent", "viserys", "otto"],
    "Alicent becomes queen through her marriage to Viserys.",
  ],
  [
    116,
    ["rhaenyra", "laenor", "corlys", "viserys"],
    "The royal marriage joins the heirs of Dragonstone and Driftmark.",
  ],
  [116, ["jace", "rhaenyra"], "Jacaerys is born into House Velaryon."],
  [
    132,
    [
      "aegon",
      "rhaenyra",
      "alicent",
      "otto",
      "aemond",
      "daemon",
      "criston",
      "corlys",
      "rhaenys",
    ],
    "Rival claims divide the realm into Greens and Blacks.",
  ],
];
