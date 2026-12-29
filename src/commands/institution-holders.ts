import { register } from "../cli.js";
import { offices, institution } from "../institutions.js";
import { period, records, detail, scopeNote } from "../service.js";
register(
  "institution holders <office>",
  "Look up documented holders, including acting appointments",
  (_, [name], o) => {
    const roles = offices(name);
    if (roles.some((r) => institution(r).coverage === "introduction"))
      throw Error("Introduction only. Use institution info.");
    const rows = records(o).filter((r) => roles.includes(r.role));
    return {
      data: rows.length
        ? rows.map((r) => ({
            office: r.role,
            holder: r.person,
            ...detail(r, o),
          }))
        : [{ office: name, holder: "Unknown", status: "unknown" }],
      pages: [
        ...roles.map((r) => institution(r).page),
        ...rows.map((r) => r.page),
      ],
      notes: [scopeNote(o)],
    };
  },
  (c) => {
    period(c);
    c.option("--faction <side>");
  },
);
