import { selectRows } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";

import { institution } from "../directory.js";
import { period, membershipRecords, detail, scopeNote } from "../service.js";
export default defineCommand(
  "institution members <organization>",
  "Known members and their documented roles",
  (_, [name], o) => {
    const org = institution(name, "organization");
    const rows = membershipRecords(name, o);
    const members = selectRows([...new Set(rows.map((r) => r.person))], o);
    return {
      data: members.map((name) => {
        const terms = rows.filter((r) => r.person === name);
        return {
          name,
          roles: [
            ...new Set(
              terms.map((r) =>
                r.group
                  ? "Member"
                  : r.status === "acting"
                    ? "Acting " + r.role
                    : r.role,
              ),
            ),
          ],
          ...(o.history || o.detail === "detailed"
            ? { records: terms.map((r) => ({ role: r.role, ...detail(r, o) })) }
            : {}),
        };
      }),
      pages: [
        org.page,
        ...rows.filter((r) => members.includes(r.person)).map((r) => r.page),
      ],
      notes: [
        (members.length ? "Known members" : "Unknown") +
          " — " +
          org.name +
          ". " +
          scopeNote(o),
      ],
    };
  },
  (c) => {
    period(c);
    c.option("--faction <side>");
  },
);
