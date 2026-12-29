import { selectRows } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";

import { institution } from "../directory.js";
import { period, officeRecords, detail, scopeNote } from "../service.js";
export default defineCommand(
  "institution holders <office>",
  "Look up documented holders, including acting appointments",
  (_, [name], o) => {
    const { roles, rows: all } = officeRecords(name, o);
    const rows = selectRows(all, o);
    return {
      data: rows.length
        ? rows.map((r) => ({
            office: r.role,
            holder: r.person,
            ...detail(r, o),
          }))
        : [{ office: name, holder: "Unknown", status: "unknown" }],
      pages: [
        ...(rows.length ? rows.map((r) => r.role) : roles).map(
          (r) => institution(r).page,
        ),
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
