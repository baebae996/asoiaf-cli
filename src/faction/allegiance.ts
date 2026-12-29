import type { Flags } from "../core/options.js";
import { find, matches } from "../core/catalog.js";
import { type Event, snapshot, cutoff, first } from "../core/snapshot.js";
type Member = {
  name: string;
  aliases: string[];
  type: string;
  region: string;
  events: Event[];
  until?: string;
};
const members: Member[] = [];
function add(
  side: string,
  episode: string,
  region: string,
  names: string,
  page: string,
  evidence: string,
  type = "character",
) {
  for (const name of names.split("|"))
    members.push({
      name,
      aliases: type === "house" ? [name.slice(6)] : [],
      type,
      region,
      events: [{ side, episode, evidence, page }],
    });
}
add(
  "black",
  "S01E10",
  "Crownlands",
  "Rhaenyra Targaryen|Daemon Targaryen|Jacaerys Velaryon|Lucerys Velaryon|Rhaenys Targaryen|Corlys Velaryon|Baela Targaryen",
  "The Black Queen",
  "Part of Rhaenyra's party at Dragonstone.",
);
add(
  "black",
  "S01E10",
  "Crownlands",
  "House Velaryon",
  "The Black Queen",
  "Corlys commits his fleet.",
  "house",
);
add(
  "black",
  "S02E03",
  "Riverlands",
  "House Blackwood",
  "Battle at the Burning Mill",
  "The Blackwoods fight for Rhaenyra.",
  "house",
);
add(
  "green",
  "S01E09",
  "Riverlands",
  "House Bracken",
  "House Bracken",
  "The Brackens support Aegon.",
  "house",
);
add(
  "black",
  "S02E07",
  "Riverlands",
  "House Tully",
  "The Red Sowing",
  "Oscar Tully pledges the Riverlands to Rhaenyra.",
  "house",
);
add(
  "black",
  "S02E07",
  "Riverlands",
  "Oscar Tully",
  "The Red Sowing",
  "Oscar confirms the oath to Rhaenyra.",
);
add(
  "black",
  "S02E07",
  "Crownlands",
  "Ulf White|Hugh Hammer|Addam of Hull",
  "The Red Sowing",
  "Joins Rhaenyra's dragonriders.",
);
add(
  "green",
  "S01E09",
  "Crownlands",
  "Aegon II Targaryen|Aemond Targaryen|Alicent Hightower|Otto Hightower|Criston Cole",
  "The Green Council",
  "Aegon's party at the coronation.",
);
add(
  "green",
  "S01E09",
  "Crownlands",
  "Green Council",
  "The Green Council",
  "Organizes Aegon's accession.",
  "organization",
);
add(
  "green",
  "S01E10",
  "Stormlands",
  "House Baratheon",
  "The Black Queen",
  "Borros accepts Aemond's marriage pact.",
  "house",
);
add(
  "green",
  "S02E01",
  "Reach",
  "House Hightower",
  "House Hightower/House of the Dragon",
  "The Hightowers muster at Oldtown for Aegon.",
  "house",
);
add(
  "green",
  "S02E01",
  "Reach",
  "Ormund Hightower",
  "Ormund Hightower",
  "Otto reports that Ormund is mustering troops at Oldtown.",
);
add(
  "triarchy",
  "S01E02",
  "Stepstones",
  "Craghas Drahar",
  "The Rogue Prince",
  "Leads the Triarchy's campaign in the Stepstones.",
);
add(
  "triarchy",
  "S02E08",
  "Free Cities",
  "Sharako Lohar",
  "The Queen Who Ever Was",
  "Commands the Triarchy fleet.",
);
add(
  "triarchy",
  "S01E01",
  "Free Cities",
  "Lys|Myr|Tyrosh",
  "Triarchy",
  "Constituent Free City.",
  "organization",
);
add(
  "green",
  "S01E09",
  "Crownlands",
  "Orwyle|Jasper Wylde|Tyland Lannister",
  "The Green Council",
  "Serves on the Green Council.",
);
member("Orwyle").events.push({
  episode: "S03E02",
  side: "black",
  page: "Orwyle",
  evidence: "Pledges fealty to Rhaenyra.",
});
add(
  "black",
  "S03E04",
  "North",
  "Torrhen Manderly",
  "Torrhen Manderly",
  "Named Master of Coin by Rhaenyra.",
);
add(
  "black",
  "S03E01",
  "Crownlands",
  "Mysaria",
  "Mysaria",
  "Serves on the Black Council.",
);
add(
  "black",
  "S01E10",
  "Crownlands",
  "Steffon Darklyn|Erryk Cargyll",
  "The Black Queen",
  "Serves in the Queensguard.",
);
add(
  "green",
  "S01E09",
  "Crownlands",
  "Arryk Cargyll",
  "The Green Council",
  "Serves Aegon.",
);
add(
  "green",
  "S02E03",
  "Riverlands",
  "Larys Strong",
  "Larys Strong",
  "Serves as Master of Whisperers.",
);
export function member(name: string) {
  return find(members, name);
}
add(
  "green",
  "S02E03",
  "Reach",
  "Gwayne Hightower",
  "Gwayne Hightower",
  "Joins Cole on campaign.",
);
add(
  "divided",
  "S01E10",
  "Crownlands",
  "House Targaryen",
  "The Black Queen",
  "Two branches claim the Iron Throne.",
  "house",
);
add(
  "green",
  "S02E07",
  "Reach",
  "Daeron Targaryen",
  "Tessarion",
  "The Green Council reports that Daeron and Tessarion have taken flight for their cause.",
);
add(
  "black",
  "S01E10",
  "Crownlands",
  "House Staunton",
  "House Staunton",
  "Simon Staunton declares for Rhaenyra.",
  "house",
);
add(
  "black",
  "S01E10",
  "Crownlands",
  "House Darklyn",
  "House Darklyn",
  "Gunthor Darklyn declares for Rhaenyra.",
  "house",
);
member("House Darklyn").events.push({
  episode: "S02E04",
  side: "green",
  page: "Sack of Duskendale",
  evidence: "The remaining house submits to Cole after the fall of Duskendale.",
});
add(
  "green",
  "S01E10",
  "Crownlands",
  "Helaena Targaryen",
  "The Black Queen",
  "Dreamfyre is counted among the Greens' dragons.",
);
member("House Bracken").events.push({
  episode: "S02E05",
  side: "black",
  page: "House Bracken",
  evidence: "Amos Bracken pledges fealty after raids on Bracken lands.",
});
member("Ulf White").events.push(
  {
    episode: "S03E07",
    side: "green",
    page: "Ulf White",
    evidence: "Ormund's agents persuade Ulf to switch sides.",
  },
  {
    episode: "S03E08",
    side: "Unknown",
    page: "Battle of Tumbleton",
    evidence: "Ulf attacks both forces. No subsequent allegiance established.",
  },
);
for (const [name, end] of Object.entries({
  "Lucerys Velaryon": "S01E10",
  "Rhaenys Targaryen": "S02E04",
  "Jacaerys Velaryon": "S03E01",
  "Sharako Lohar": "S03E01",
  "Otto Hightower": "S03E02",
  "Helaena Targaryen": "S03E08",
  "Green Council": "S03E02",
  "Jasper Wylde": "S03E02",
  "Steffon Darklyn": "S02E06",
  "Arryk Cargyll": "S02E02",
  "Erryk Cargyll": "S02E02",
  Mysaria: "S03E08",
  "Craghas Drahar": "S01E03",
  "Criston Cole": "S03E06",
  "Ormund Hightower": "S03E08",
}))
  member(name).until = end;
export function roster(side: string, o: Flags) {
  const end = cutoff(o);
  return members.flatMap((m) => {
    const e = snapshot(m.events, o);
    if (
      !e ||
      e.side !== side ||
      (!first(o) && m.until && end >= m.until) ||
      !matches(m.region, o.region?.replace(/^the /i, "")) ||
      (o.type && o.type !== "all" && m.type !== o.type)
    )
      return [];
    return [
      {
        name: m.name,
        type: m.type,
        region: m.region,
        episode: e.episode,
        page: e.page,
      },
    ];
  });
}
export function affiliation(name: string, o: Flags, fallback?: string) {
  const m = members.find((x) => x.name === name);
  return m ? snapshot(m.events, o)?.side : fallback;
}

// Only transitions between two known affiliations count as a switch.
export function switches() {
  return members.flatMap((m) =>
    m.events.flatMap((e, i) => {
      const prior = m.events[i - 1];
      if (
        !prior ||
        prior.side === "Unknown" ||
        e.side === "Unknown" ||
        prior.side === e.side
      )
        return [];
      return [{ name: m.name, before: prior.side, ...e }];
    }),
  );
}
