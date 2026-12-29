import { season1 } from "./season1.js";
import { season2 } from "./season2.js";
import { season3 } from "./season3.js";
import type { Scene } from "./events.js";
import type { Catalog } from "../core/catalog.js";
import { article } from "./guide.js";

export const scenes = [...season1, ...season2, ...season3];
export function evidence(row: Scene) {
  const links = [article(row.episode)];
  if (row.event === "Lords swear fealty to Rhaenyra")
    links.push(
      "https://www.tvline.com/news/house-of-the-dragon-premiere-recap-season-1-episode-1-1234861522/",
    );
  return links;
}
export function describe(db: Catalog, row: Scene, detailed: boolean) {
  return {
    episode: row.episode,
    event: row.event,
    ...(detailed
      ? { type: row.type, location: row.location, people: db.names(row.people) }
      : {}),
  };
}
