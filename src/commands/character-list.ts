import { affiliation } from "../allegiance.js";
import { register, choice } from "../cli.js";
import { house, matches, normalize } from "../catalog.js";
register(
  "character list",
  "Filter the cast by affiliation, episode or identity",
  (db, _, o) => {
    const family = o.house ? house(o.house).name : null;
    const list = db.people.filter(
      (p) =>
        (!family || p.house === family) &&
        matches(p.gender, o.gender) &&
        matches(
          db.canon === "show" ? affiliation(p.name, o, p.faction) : p.faction,
          o.faction,
        ) &&
        matches(
          db.membershipRegion(p).replace(/^The /, ""),
          o.region?.replace(/^the /i, ""),
        ) &&
        (!o.rider || db.mounts(p).length) &&
        (!o.title ||
          p.titles?.some((t) =>
            normalize(t).includes(normalize(o.title ?? "")),
          )) &&
        (!o.episode || p.episodes?.includes(o.episode.toUpperCase())) &&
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
        first: p.episodes?.[0],
        birthAC: p.birth,
      })),
      pages: list.slice(0, o.limit).map((p) => p.page),
    };
  },
  (c) => {
    c.option("--house <name>")
      .option("--gender <gender>")
      .option("--faction <side>")
      .option("--region <name>")
      .option("--rider")
      .option("--title <title>")
      .option("--episode <SxxExx>")
      .option("--appeared");
    choice(c, "sort", ["name", "appearance", "age"], "name");
  },
);
