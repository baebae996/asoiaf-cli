import {
  council,
  king,
  queen,
  hand,
  blackHand,
  lc,
  qlc,
  commander,
  institution,
} from "./institutions.js";
type Status = "appointed" | "acting" | "nominated" | "vacant" | "unknown";
export type Side = "Greens" | "Blacks" | "Unknown";
export type Service = {
  person: string;
  role: string;
  first: string;
  through: string;
  side: Side;
  status: Status;
  page: string;
  group?: string;
  // A change of court need not be a new appointment.
  continued?: boolean;
  councilFrom?: string;
  factionSince?: string;
  appointed?: string;
  released?: string;
  duringOnly?: boolean;
  evidence?: string;
};
// Inclusive evidence windows, not inferred accession or dismissal dates.
// An isolated observation supports only that episode unless corroborated.
function term(
  person: string,
  role: string,
  first: string,
  through: string,
  side: Side = "Unknown",
  extra: Partial<Service> = {},
): Service {
  return {
    person,
    role,
    first,
    through,
    side,
    status: "appointed",
    page: institution(role).page,
    ...extra,
  };
}
const cole = "Criston Cole",
  otto = "Otto Hightower",
  corlys = "Corlys Velaryon",
  daemon = "Daemon Targaryen";
export const service = [
  term(otto, hand, "S01E01", "S01E03", "Unknown", {
    released: "S01E04",
    page: hand,
  }),
  term("Lyonel Strong", hand, "S01E05", "S01E05", "Unknown", {
    page: hand,
    released: "S01E06",
  }),
  term(otto, hand, "S01E07", "S02E01", "Greens", {
    released: "S02E02",
    evidence: "Second term. Back in office by Driftmark.",
  }),
  term(cole, hand, "S02E02", "S03E05", "Greens", {
    appointed: "S02E02",
    released: "S03E06",
    evidence: "Aegon replaces Otto with Cole.",
  }),
  term(otto, hand, "S02E06", "S02E06", "Greens", {
    status: "nominated",
    page: "Smallfolk (episode)",
    evidence: "Aemond proposes recalling Otto. No reinstatement confirmed.",
  }),
  term("Vacant", hand, "S03E06", "S03E06", "Greens", { status: "vacant" }),
  term(corlys, blackHand, "S02E06", "S03E04", "Blacks", {
    page: "Corlys Velaryon",
    evidence: "Offered in S02E05. Seen serving by S02E06.",
  }),
  term("Alyn of Hull", blackHand, "S03E04", "S03E04", "Blacks", {
    status: "acting",
    evidence: "Corlys delegates his duties temporarily.",
  }),
  term("Aemond Targaryen", "Prince Regent", "S02E05", "S03E01", "Greens", {
    appointed: "S02E05",
    page: "Regent (episode)",
  }),
  term("Harrold Westerling", lc, "S01E02", "S01E08", "Unknown", {
    released: "S01E09",
    page: king,
  }),
  term(cole, lc, "S01E09", "S03E05", "Greens", {
    released: "S03E06",
    page: "Criston Cole",
    evidence: "Designation announced in S01E09. Exact investiture unknown.",
  }),
  term("Steffon Darklyn", king, "S01E02", "S01E09", "Unknown", {
    group: king,
    page: "Steffon Darklyn",
  }),
  term("Steffon Darklyn", queen, "S01E10", "S01E10", "Blacks", {
    group: queen,
    page: "Steffon Darklyn",
  }),
  term("Steffon Darklyn", council, "S01E10", "S01E10", "Blacks", {
    group: council,
    page: "Steffon Darklyn",
  }),
  term(corlys, council, "S01E10", "S02E05", "Blacks", {
    group: council,
    page: "Corlys Velaryon",
  }),
  term("Steffon Darklyn", qlc, "S02E01", "S02E05", "Blacks", {
    released: "S02E06",
    page: "Steffon Darklyn",
  }),
  term("Lyman Beesbury", "Master of Coin", "S01E01", "S01E08", "Unknown", {
    released: "S01E09",
    page: council,
  }),
  term("Tyland Lannister", "Master of Coin", "S02E01", "S02E08", "Greens", {
    page: council,
  }),
  term("Torrhen Manderly", "Master of Coin", "S03E04", "S03E08", "Blacks", {
    appointed: "S03E04",
    page: "Torrhen Manderly",
  }),
  term("Mysaria", council, "S03E01", "S03E02", "Blacks", {
    group: council,
    page: "Mysaria",
  }),
  term("Mysaria", "Mistress of Whisperers", "S03E03", "S03E07", "Blacks", {
    released: "S03E08",
    page: "Mysaria",
  }),
  term("Lyonel Strong", "Master of Laws", "S01E01", "S01E04", "Unknown", {
    page: council,
  }),
  term("Jasper Wylde", "Master of Laws", "S01E06", "S03E01", "Greens", {
    page: "Jasper Wylde",
    released: "S03E02",
  }),
  term(corlys, "Master of Ships", "S01E01", "S01E02", "Unknown", {
    page: council,
  }),
  term("Tyland Lannister", "Master of Ships", "S01E03", "S01E08", "Unknown", {
    page: council,
  }),
  term("Larys Strong", "Master of Whisperers", "S02E03", "S02E08", "Greens", {
    page: "Larys Strong",
  }),
  term("Mellos", "Grand Maester", "S01E01", "S01E05", "Unknown", {
    page: council,
  }),
  term("Orwyle", "Grand Maester", "S01E06", "S03E01", "Greens", {
    page: "Orwyle",
  }),
  term("Orwyle", "Grand Maester", "S03E02", "S03E08", "Blacks", {
    page: "Orwyle",
    continued: true,
    councilFrom: "S03E04",
    evidence: "Pledges to Rhaenyra while continuing as Grand Maester.",
  }),
  term(daemon, commander, "S01E01", "S01E01", "Unknown", {
    duringOnly: true,
  }),
  term("Harwin Strong", commander, "S01E06", "S01E06", "Unknown", {
    page: "Harwin Strong",
    released: "S01E06",
    evidence: "Documented during this episode. Exact term unknown.",
  }),
  term(cole, king, "S01E02", "S03E05", "Greens", {
    released: "S03E06",
    group: king,
    page: "The Rogue Prince",
  }),
  term("Erryk Cargyll", queen, "S01E10", "S02E01", "Blacks", {
    group: queen,
    released: "S02E02",
  }),
  term("Arryk Cargyll", king, "S01E09", "S02E01", "Greens", {
    group: king,
    released: "S02E02",
  }),
  term("Rhaenyra Targaryen", council, "S01E06", "S01E06", "Unknown", {
    group: council,
  }),
];
