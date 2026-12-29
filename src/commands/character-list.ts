import { records, membershipRecords } from "../service.js";
import { directory, sharedOffices, council } from "../institutions.js";
import { honors, profileTitles } from "../honors.js";
import { episodeEnd, episodeKey } from "../core/episode.js";
import { timed } from "../timeline.js";
import { affiliation } from "../allegiance.js";
import { register, choice } from "../cli.js";
import { house, matches, normalize } from "../catalog.js";
register(
  "character list",
  "Filter the cast by affiliation, episode or identity",
  (db, _, o) => {
    if (o.at && (!o.title || db.canon !== "show"))
      throw Error("--at requires --title and --canon show");
    if (o.at && o.episode && episodeEnd(o.episode) > episodeEnd(o.at))
      throw Error("--episode exceeds --at");
    const query = normalize(o.title ?? "");
    const role = directory.find((e) =>
      [e.name, ...e.aliases].some((n) => normalize(n) === query),
    );
    const roles =
      sharedOffices(query) ??
      (role?.kind === "office" ? [role.name] : undefined);
    const org =
      role?.kind === "membership"
        ? council
        : role?.kind === "organization"
          ? query
          : undefined;
    const officeFilter = db.canon === "show" && !!(roles || org);
    const filters = { ...o, history: !o.at };
    const terms = !officeFilter
      ? []
      : org
        ? membershipRecords(org, filters)
        : records(filters).filter(
            (r) => r.status !== "nominated" && roles?.includes(r.role),
          );
    const selected = new Set(terms.map((r) => r.person));
    const family = o.house ? house(o.house).name : null;
    const list = db.people.filter(
      (p) =>
        (!family || p.house === family) &&
        matches(p.gender, o.gender) &&
        (officeFilter ||
          matches(
            db.canon === "show" ? affiliation(p.name, o, p.faction) : p.faction,
            o.faction,
          )) &&
        matches(
          db.membershipRegion(p).replace(/^The /, ""),
          o.region?.replace(/^the /i, ""),
        ) &&
        (!o.rider || db.mounts(p).length) &&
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
        (!o.appeared || p.episodes?.length),
    );
    list.sort(
      (a, b) =>
        (o.sort === "age"
          ? (a.birth ?? Infinity) - (b.birth ?? Infinity)
          : o.sort === "appearance"
            ? (a.episodes?.[0] ?? "Z").localeCompare(b.episodes?.[0] ?? "Z")
            : 0) || a.name.localeCompare(b.name),
    );
    return {
      data: list.map((p) => ({
        name: p.name,
        house: p.house,
        first:
          !o.at || (p.episodes?.[0] ?? "") <= episodeEnd(o.at)
            ? p.episodes?.[0]
            : undefined,
        birthAC: p.birth,
      })),
      pages: [
        ...list.slice(0, o.limit).map((p) => p.page),
        ...terms
          .filter((r) => list.some((p) => p.name === r.person))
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
