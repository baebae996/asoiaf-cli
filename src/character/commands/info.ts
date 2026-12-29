import { profileTitles } from "../../institution/honors.js";
import { affiliation } from "../../faction/allegiance.js";
import { defineCommand } from "../../core/command.js";

import { unknown } from "../../core/catalog.js";
export default defineCommand(
  "character info <name>",
  "Show a character profile",
  (db, [name], o) => {
    const p = db.person(name);
    const detail = o.detail === "detailed";
    const data = {
      name: p.name,
      aliases: p.aliases,
      house: p.house ?? unknown,
      titles: db.canon === "show" ? profileTitles(p) : (p.titles ?? []),
      faction:
        (db.canon === "show" ? affiliation(p.name, o, p.faction) : p.faction) ??
        unknown,
      age: p.age ? p.age + " (season " + p.ageSeason + ")" : unknown,
      parents: db.parents(p).map((x) => x.name),
      spouses: db.spouses(p).map((x) => x.name),
      children: db.children(p).map((x) => x.name),
      dragons: db.mounts(p).map((x) => x.name),
      actors: p.actors,
      location: p.location ?? unknown,
      firstAppearance: p.episodes?.[0],
      ...(detail
        ? {
            birthAC: p.birth,
            biography: db.canon === "show" ? p.biography : undefined,
            siblings: db.siblings(p).map((x) => x.name),
            episodes: p.episodes,
            region: db.membershipRegion(p),
          }
        : {}),
    };
    return { data, pages: [p.page] };
  },
  undefined,
  { splitLineage: true },
);
