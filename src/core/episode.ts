// Fixed-width episode keys sort in viewing order. Keep show coverage here.
const lengths = [10, 8, 8] as const;
export const seasons = lengths.map((_, i) => String(i + 1));
export const seasonKey = (n: string) => "S" + n.padStart(2, "0");
export const premiere = seasonKey(seasons[0]) + "E01";
export function episodeEnd(input = seasonKey(seasons.at(-1)!)) {
  const m = /^S(\d{2})(?:E(\d{2}))?$/i.exec(input);
  const last = m && lengths[Number(m[1]) - 1];
  const ep = Number(m?.[2] ?? last);
  if (!m || !last || ep < 1 || ep > last)
    throw Error("Expected a covered season or episode, e.g. S02 or S02E08");
  return "S" + m[1] + "E" + String(ep).padStart(2, "0");
}
export function episodeKey(input: string) {
  if (!/E/i.test(input)) throw Error("Expected an episode, e.g. S02E01");
  return episodeEnd(input);
}
export function duringSeason(episode: string, season?: string) {
  return !season || episode.startsWith(seasonKey(season));
}
export function windowFor({
  season,
  at,
  history,
}: {
  season?: string;
  at?: string;
  history?: boolean;
}) {
  if (season !== undefined && (!seasons.includes(season) || at !== undefined))
    throw Error("Use --season " + seasons.join(", ") + " separately from --at");
  const end = episodeEnd(season ? seasonKey(season) : at);
  return {
    start: season ? seasonKey(season) + "E01" : history ? premiere : end,
    end,
  };
}
export function overlaps(
  start: string,
  end: string,
  window: { start: string; end: string },
) {
  return start <= window.end && end >= window.start;
}
