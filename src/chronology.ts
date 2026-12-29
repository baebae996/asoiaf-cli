// Approximate show chronology, not the book calendar. Use the main story
// (not the Great Council prologue) for the end of the premiere.
const seasonOne = [112, 112, 115, 116, 116, 126, 126, 132, 132, 132];
export function yearAt(at: string) {
  return at.startsWith("S01") ? seasonOne[Number(at.slice(-2)) - 1] : 132;
}
export const chronology = "https://houseofthedragontimeline.com/";

export const jumps = [
  ["S01E01 prologue", "S01E01", "~11 years"],
  ["S01E01", "S01E02", "~6 months"],
  ["S01E02", "S01E03", "nearly 3 years"],
  ["S01E03", "S01E04", "over a year"],
  ["S01E04", "S01E05", "days to weeks"],
  ["S01E05", "S01E06", "10 years"],
  ["S01E06", "S01E07", "days to weeks"],
  ["S01E07", "S01E08", "6 years"],
  ["S01E08", "S01E09", "a few hours"],
  ["S01E09", "S01E10", "a few hours"],
  ["S01E10", "S02E01", "~8 days"],
  ["S02E01", "S02E02", "minutes"],
  ["S02E02", "S02E03", "~half a day"],
];
