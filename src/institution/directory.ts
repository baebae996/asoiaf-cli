import { find, normalize } from "../core/catalog.js";
function entry(
  name: string,
  kind: "organization" | "office" | "membership",
  duties: string,
  options: {
    aliases?: string[];
    groups?: string[];
    page?: string;
    intro?: boolean;
    authority?: string;
    limits?: string;
  } = {},
) {
  return {
    name,
    kind,
    duties,
    aliases: options.aliases ?? [],
    groups: options.groups ?? [],
    page: options.page ?? name,
    coverage: options.intro ? "introduction" : "selected records",
    authority: options.authority ?? "Unknown",
    limits: options.limits ?? "Unknown",
  };
}
export const council = "Small Council",
  king = "Kingsguard",
  queen = "Queensguard",
  watch = "City Watch",
  hand = "Hand of the King",
  blackHand = "Hand of the Queen",
  lc = "Lord Commander of the Kingsguard",
  qlc = "Lord Commander of the Queensguard",
  commander = "Commander of the City Watch";
const city = "City Watch of King's Landing";
const seat = { groups: [council] };
export const directory = [
  entry(
    council,
    "organization",
    "Advises the sovereign and administers the realm.",
    {
      aliases: ["Black Council", "Green Council"],
      limits: "Attendance alone does not establish a seat.",
    },
  ),
  entry(
    king,
    "organization",
    "Sworn knights protecting the king and royal family.",
    { limits: "Vows include lifelong service, no marriage and no lands." },
  ),
  entry(
    queen,
    "organization",
    "Sworn knights protecting Rhaenyra and her household.",
    { page: king },
  ),
  entry(watch, "organization", "Patrols King's Landing and guards the gates.", {
    aliases: ["Gold Cloaks", "Goldcloaks", city],
    page: city,
  }),
  entry(hand, "office", "Advises the king and governs in his name.", {
    ...seat,
    authority: "The king appoints the Hand.",
    limits: "Delegated authority. The king may dismiss the Hand.",
  }),
  entry(blackHand, "office", "Advises the queen and acts in her name.", {
    ...seat,
    page: hand,
    authority: "The reigning queen.",
    limits: "Authority is delegated by the queen.",
  }),
  entry("Prince Regent", "office", "Governs for a monarch unable to rule.", {
    ...seat,
    aliases: ["Regent"],
    page: "Regent",
    authority: "The council can choose a regent during incapacity.",
    limits: "A regency does not confer succession.",
  }),
  entry(lc, "office", "Commands the king's sworn guards.", {
    groups: [king, council],
    aliases: ["Kingsguard Lord Commander"],
    limits: "The commander remains bound by the white cloak's vows.",
  }),
  entry(qlc, "office", "Commands the queen's sworn guards.", {
    groups: [queen, council],
    page: king,
    aliases: ["Queensguard Lord Commander"],
  }),
  entry(
    "Master of Coin",
    "office",
    "Oversees the crown's treasury and finances.",
    seat,
  ),
  entry(
    "Master of Laws",
    "office",
    "Advises on law and the administration of justice.",
    seat,
  ),
  entry(
    "Master of Ships",
    "office",
    "Oversees the royal fleet and naval affairs.",
    seat,
  ),
  entry(
    "Mistress of Whisperers",
    "office",
    "Gathers intelligence for the queen.",
    { ...seat, page: "Master of Whisperers" },
  ),
  entry(
    "Master of Whisperers",
    "office",
    "Gathers intelligence for the crown.",
    seat,
  ),
  entry(
    "Grand Maester",
    "office",
    "Provides scholarly and medical counsel at court.",
    { ...seat, authority: "Selected by the Citadel's Conclave." },
  ),
  entry(commander, "office", "Commands the Gold Cloaks in King's Landing.", {
    groups: [watch],
    page: city,
    aliases: ["City Watch Commander", "Commander of the Gold Cloaks"],
  }),
  entry(
    "Citadel",
    "organization",
    "Oldtown's center of learning where maesters train.",
    { intro: true },
  ),
  entry(
    "Faith of the Seven",
    "organization",
    "Religion worshipping one deity in seven aspects, served by septons and septas.",
    { intro: true },
  ),
  entry(
    "Night's Watch",
    "organization",
    "A sworn brotherhood guarding the Wall for life.",
    { intro: true },
  ),
  entry(
    "Dragonkeepers",
    "organization",
    "Tend the Targaryen dragons and guide their handling.",
    { intro: true },
  ),
  entry(
    "Adviser to the King",
    "office",
    "Offers counsel to the king. The designation alone establishes no specific portfolio.",
    { intro: true, page: council, aliases: ["Advisor to the King"] },
  ),
  entry(
    "Small Council Member",
    "membership",
    "A seat on the council, separate from any particular office.",
    { ...seat, intro: true, page: council },
  ),
];
export type Entry = (typeof directory)[number];
export function institution(name: string, kind?: Entry["kind"]) {
  return find(
    directory.filter((e) => !kind || e.kind === kind),
    name,
  );
}
// Generic searches span both courts. Full titles retain the named sovereign.
export function sharedOffices(name: string) {
  switch (normalize(name)) {
    case "hand":
      return [hand, blackHand];
    case "lord commander":
      return [lc, qlc];
    case "whisperers":
    case "master of whisperers":
      return ["Master of Whisperers", "Mistress of Whisperers"];
  }
}
export function offices(name: string) {
  return sharedOffices(name) ?? [institution(name, "office").name];
}
