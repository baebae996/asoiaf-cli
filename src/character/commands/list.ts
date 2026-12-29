import { selectRows } from "../../core/result.js";
import { activeRidersAt } from "../../dragon/state.js";
import { titleRecords } from "../../institution/service.js";
import { factionKey } from "../../faction/data.js";
import {
  honors,
  profileTitles,
  isPersonalTitle,
} from "../../institution/honors.js";
import { episodeEnd, episodeKey } from "../../core/episode.js";
import { timed } from "../../core/snapshot.js";
import { affiliation } from "../../faction/allegiance.js";
import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { house, matches, normalize } from "../../core/catalog.js";
export default defineCommand(
  "character list",
  "Filter the cast by affiliation, episode or identity",
  (db, _, o) => {
    if (o.at && (!o.title || db.canon !== "show"))
      throw Error("--at requires --title and --canon show");
    const at = o.at ? episodeEnd(o.at) : undefined;
    const riders = at && o.rider ? activeRidersAt(db, at) : undefined;
    if (at && o.episode && o.episode > at)
      throw Error("--episode exceeds --at");
    const query = normalize(o.title ?? "");
    const resolved =
      db.canon === "show" && o.title
        ? titleRecords(o.title, o, isPersonalTitle(db.people, query))
        : undefined;
    const officeFilter = resolved !== undefined;
    const terms = resolved ?? [];
    const side = factionKey(o.faction);
    const selected = new Set(terms.map((r) => r.person));
    const family = o.house ? house(o.house).name : null;
    const list = db.people.filter(
      (p) =>
        (!family || p.house === family) &&
        matches(p.gender, o.gender) &&
        (officeFilter ||
          matches(
            db.canon === "show" ? affiliation(p.name, o, p.faction) : p.faction,
            side,
          )) &&
        matches(
          db.membershipRegion(p).replace(/^The /, ""),
          o.region?.replace(/^the /i, ""),
        ) &&
        (!o.rider || (riders ? riders.has(p.id) : db.mounts(p).length)) &&
        (!o.title ||
          (officeFilter
            ? selected.has(p.name)
            : (o.at
                ? honors(p, o)
                : db.canon === "show"
                  ? profileTitles(p)
                  : p.titles
              )?.some((t) =>
                o.at ? normalize(t) === query : normalize(t).includes(query),
              ))) &&
        (!o.episode || p.episodes?.includes(o.episode)) &&
        (!o.appeared || p.episodes?.some((ep) => !at || ep <= at)),
    );
    list.sort(
      (a, b) =>
        (o.sort === "age"
          ? (a.birth ?? Infinity) - (b.birth ?? Infinity)
          : o.sort === "appearance"
            ? (a.episodes?.[0] ?? "Z").localeCompare(b.episodes?.[0] ?? "Z")
            : 0) || a.name.localeCompare(b.name),
    );
    const visible = selectRows(list, o);
    return {
      data: visible.map((p) => ({
        name: p.name,
        house: p.house,
        first:
          !at || (p.episodes?.[0] ?? "") <= at ? p.episodes?.[0] : undefined,
        birthAC: p.birth,
      })),
      pages: [
        ...visible.map((p) => p.page),
        ...terms
          .filter((r) => visible.some((p) => p.name === r.person))
          .map((r) => r.page),
      ],
      notes:
        o.title && !list.length
          ? ["Unknown — no matching documented titles."]
          : undefined,
    };
  },
  (c) => {
    timed(c);
    c.option("--house <name>")
      .option("--gender <gender>")
      .option("--faction <side>")
      .option("--region <name>")
      .option("--rider")
      .option("--title <title>")
      .option("--episode <SxxExx>", "Filter by credited episode", episodeKey)
      .option("--appeared");
    choice(c, "sort", ["name", "appearance", "age"], "name");
  },
);
