import { places, type Place } from "./places.js";
export function point(p: Place) {
  if (!p.point) throw Error("No verified map marker for " + p.name);
  return p.point;
}
export function nearby(p: Place, type?: string, n = 5) {
  const [x, y] = point(p);
  return places
    .filter(
      (q) =>
        q !== p && q.point && (!type || q.types.includes(type.toLowerCase())),
    )
    .map((q) => {
      const [u, v] = point(q);
      const direction = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"][
        (8 + Math.round((Math.atan2(v - y, u - x) * 4) / Math.PI)) % 8
      ];
      return { q, direction, rank: Math.hypot(u - x, v - y) };
    })
    .sort((a, b) => a.rank - b.rank)
    .slice(0, n);
}
export const approximation =
  "Approximate directions on a speculative map. Only indexed markers are ranked.";
