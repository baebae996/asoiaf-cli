import { find, matches, normalize } from "../core/catalog.js";
import type { Flags } from "../core/options.js";
export const atlas = "https://www.sermountaingoat.co.uk/map/";
export interface Place {
  name: string;
  aliases: string[];
  types: string[];
  region: string;
  continent: string;
  house?: string;
  point?: [number, number];
  page: string;
}
// Manually read marker centers from theMountainGoat's 2012 speculative map.
// Units are pixels of the 2000px preview, with the northern 440px margin removed.
// No terrestrial distances or battlefield coordinates are implied. See DATA.md.
type Entry = [string, string, string?, number?, number?, string?];
const region = (
  area: string,
  entries: Entry[],
  continent = "Westeros",
): Place[] =>
  entries.map(([name, kinds, house, x, y, page]) => ({
    name,
    types: kinds.split(" "),
    region: area,
    continent,
    house: house || undefined,
    aliases: name.startsWith("The ") ? [name.slice(4)] : [],
    page: page ?? name,
    point: x != null && y != null ? [x, y + 440] : undefined,
  }));
export const places = [
  ...region("Crownlands", [
    ["King's Landing", "city port", "Targaryen", 411, 552],
    ["Red Keep", "castle", "Targaryen"],
    ["Dragonstone", "castle island", "Targaryen", 524, 485],
    ["Driftmark", "island", "Velaryon"],
    ["High Tide", "castle", "Velaryon"],
    ["Hull", "town port", "Velaryon"],
    ["Spicetown", "town port", "Velaryon"],
    ["Rook's Rest", "castle", "Staunton", 475, 481],
    ["Duskendale", "town port", "Darklyn", 451, 511],
    ["Rosby", "castle", "Rosby", 430, 537],
    ["Stokeworth", "castle", "Stokeworth", 422, 529],
    ["Sharp Point", "castle", "Bar Emmon", 513, 512],
    ["Stonedance", "castle", "Massey", 521, 530],
    ["Claw Isle", "island", "Celtigar"],
    ["Blackwater Bay", "bay"],
    ["Kingswood", "forest"],
    ["Massey's Hook", "peninsula"],
    ["The Gullet", "strait", "", undefined, undefined, "Gullet"],
  ]),
  ...region("Reach", [
    ["Oldtown", "city port", "Hightower", 167, 779],
    ["The Hightower", "castle", "Hightower"],
    ["The Citadel", "institution"],
    ["Tumbleton", "town castle", "Footly", 362, 587],
    ["Bitterbridge", "town castle", "Caswell", 310, 622],
    ["Highgarden", "castle", "Tyrell", 231, 697],
    ["Horn Hill", "castle", "Tarly", 233, 733],
    ["Honeyholt", "castle", "Beesbury", 176, 753],
    ["Goldengrove", "castle", "Rowan", 232, 622],
    ["Longtable", "castle", "Merryweather", 305, 642],
    ["Cider Hall", "castle", "Fossoway", 279, 665],
    ["Ashford", "town castle", "Ashford", 316, 677],
    ["The Arbor", "island", "Redwyne"],
    ["Honeywine", "river"],
    ["The Mander", "river"],
    ["Shield Islands", "archipelago"],
  ]),
  ...region("Riverlands", [
    ["Harrenhal", "castle", "Strong", 364, 457],
    ["Gods Eye", "lake"],
    ["Isle of Faces", "island"],
    ["Riverrun", "castle", "Tully", 287, 432],
    ["The Twins", "castle", "Frey", 285, 328],
    ["Stone Hedge", "castle", "Bracken", 327, 434],
    ["Raventree Hall", "castle", "Blackwood", 340, 447],
    ["Burning Mill", "mill"],
    ["Maidenpool", "town port", "Mooton", 435, 460],
    ["Seagard", "castle port", "Mallister", 283, 351],
    ["Darry", "castle", "Darry", 374, 435],
    ["Pinkmaiden", "castle", "Piper", 280, 473],
    ["The Trident", "river"],
    ["Red Fork", "river"],
    ["Green Fork", "river"],
    ["Blue Fork", "river"],
    ["Lord Harroway's Town", "town"],
    ["Stoney Sept", "town"],
  ]),
  ...region("North", [
    ["Winterfell", "castle", "Stark", 314, 63],
    ["White Harbor", "city port", "Manderly", 364, 177],
    ["Moat Cailin", "ruin", "", 320, 202],
    ["Barrowton", "town", "Dustin", 242, 166],
    ["The Dreadfort", "castle", "Bolton"],
    ["Karhold", "castle", "Karstark"],
    ["Bear Island", "island", "Mormont"],
    ["The Neck", "region"],
    ["The Wall", "fortification"],
    ["Castle Black", "castle"],
  ]),
  ...region("Vale", [
    ["The Eyrie", "castle", "Arryn"],
    ["Gulltown", "city port", "Grafton", 531, 389],
    ["Runestone", "castle", "Royce"],
    ["Bloody Gate", "fortification"],
    ["Mountains of the Moon", "mountain"],
  ]),
  ...region("Stormlands", [
    ["Storm's End", "castle", "Baratheon", 490, 650],
    ["Shipbreaker Bay", "bay"],
    ["Tarth", "island", "Tarth"],
    ["Evenfall Hall", "castle", "Tarth", 534, 631],
    ["Blackhaven", "castle", "Dondarrion"],
    ["Rainwood", "forest"],
    ["Griffin's Roost", "castle", "Connington"],
    ["Cape Wrath", "peninsula"],
  ]),
  ...region("Westerlands", [
    // One city symbol serves both labels. No separate castle marker.
    ["Casterly Rock", "castle", "Lannister"],
    ["Lannisport", "city port", "Lannister", 159, 524],
    ["Golden Tooth", "castle", "Lefford"],
    ["Crakehall", "castle", "Crakehall", 139, 589],
    ["Castamere", "castle", "Reyne"],
  ]),
  ...region("Iron Islands", [
    ["Pyke", "castle island", "Greyjoy"],
    ["Great Wyk", "island"],
    ["Harlaw", "island"],
  ]),
  ...region("Dorne", [
    ["Sunspear", "castle", "Martell", 532, 829],
    ["Starfall", "castle", "Dayne"],
    ["Planky Town", "town port"],
    ["Greenblood", "river"],
  ]),
  ...region(
    "Narrow Sea",
    [
      ["Stepstones", "archipelago"],
      ["Bloodstone", "island"],
    ],
    "Between Westeros and Essos",
  ),
  ...region(
    "Free Cities",
    [
      ["Braavos", "city port", "", 667, 286],
      ["Pentos", "city port", "", 671, 538],
      ["Tyrosh", "city port", "", 614, 715],
      ["Myr", "city port", "", 726, 693],
      ["Lys", "city port", "", 683, 831],
      ["Volantis", "city port"],
      ["Norvos", "city"],
      ["Qohor", "city"],
      ["Lorath", "city port"],
    ],
    "Essos",
  ),
  ...region("Westeros", [
    ["The North", "region"],
    ["The Vale", "region"],
    ["The Reach", "region"],
    ["The Riverlands", "region"],
    ["The Westerlands", "region"],
    ["The Stormlands", "region"],
    ["The Crownlands", "region"],
    ["Iron Islands", "archipelago region"],
    ["Dorne", "region"],
    ["Kingsroad", "road"],
    ["Roseroad", "road"],
    ["Blackwater Rush", "river"],
  ]),
  ...region("Known world", [["Westeros", "continent"]]),
  ...region("Known world", [["Essos", "continent"]], "Essos"),
];
export function place(input: string) {
  const key = normalize(input);
  // Do not silently replace an unmapped feature with a nearby namesake.
  const exact = places.find((p) => normalize(p.name) === key);
  if (exact) return exact;
  return find(places, input);
}
export function filters(p: Place, o: Flags) {
  return (
    matches(p.region, o.region?.replace(/^the /i, "")) &&
    matches(p.continent, o.continent) &&
    (!o.type || p.types.some((t) => matches(t, o.type))) &&
    matches(p.house, o.house?.replace(/^house /i, ""))
  );
}
export function summary(p: Place) {
  return {
    name: p.name,
    type: p.types,
    region: p.region,
    continent: p.continent,
    house: p.house,
  };
}
export const coverage =
  "Selected records only. House denotes the traditional seat or holding, not wartime control.";
