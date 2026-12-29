import type { Person } from "./data.js";

// Approximate show chronology, not the book calendar. Use the main story
// (not the Great Council prologue) for the end of the premiere.
const seasonOne = [112, 112, 115, 116, 116, 126, 126, 132, 132, 132];
export function yearAt(at: string) {
  return at.startsWith("S01") ? seasonOne[Number(at.slice(-2)) - 1] : 132;
}
export const chronology = "https://houseofthedragontimeline.com/";

// Boundary episodes matter even when two events share the same AC year.
// A credit can be a flashback, so never infer death from the last credit.
const deaths: Record<string, string> = {
  laena: "S01E06",
  luke: "S01E10",
  jace: "S03E01",
  helaena: "S03E08",
};

type Age = {
  age: number | null;
  ageStatus: "estimated" | "at death" | "stillborn" | "not born" | "unknown";
  basis: string;
};

export function ageAt(p: Person, at: string): Age {
  const missing = (ageStatus: Age["ageStatus"], basis: string): Age => ({
    age: null,
    ageStatus,
    basis,
  });
  if (p.id === "visenyaYoung")
    return at < "S01E10"
      ? missing("not born", "Before delivery")
      : missing("stillborn", "Age not applicable");
  const death = deaths[p.id];
  const ended = death && death <= at;
  const year = yearAt(ended ? death : at);
  const ageStatus = ended ? "at death" : "estimated";
  if (p.id === "infant")
    return { age: 0, ageStatus: "at death", basis: "Newborn" };
  // The king appears in the prologue only. The present-day calendar would
  // incorrectly keep aging him throughout the series.
  if (p.id === "jae") return missing("unknown", "Prologue only");
  if (p.birth !== undefined) {
    if (
      year < p.birth ||
      (p.id === "jace" && at < "S01E06") ||
      (p.id === "helaena" && at === "S01E03")
    )
      return missing("not born", "Before birth");
    // An estimated birth year cannot place a newborn on either side of
    // an off-screen jump. Do not infer birth from the year alone.
    if (year === p.birth && ["baela", "daeron"].includes(p.id) && at < "S01E06")
      return missing(
        "unknown",
        "Birth falls near a time jump. Exact timing unknown.",
      );
    return {
      age: year - p.birth,
      ageStatus,
      basis: year + " AC minus " + p.birth + " AC (approx.)",
    };
  }
  if (
    p.age !== undefined &&
    p.ageSeason === 2 &&
    at >= "S02E01" &&
    year === 132
  )
    return {
      age: p.age,
      ageStatus,
      basis: "Season " + p.ageSeason + " age (approx.)",
    };
  return missing("unknown", "Insufficient age evidence");
}
