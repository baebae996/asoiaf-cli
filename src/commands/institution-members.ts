import { register } from "../cli.js";
import { institution } from "../institutions.js";
import {
  period,
  records,
  groupsFor,
  detail,
  scopeNote,
  sideOf,
} from "../service.js";
register(
  "institution members <organization>",
  "Known members and their documented roles",
  (_, [name], o) => {
    const org = institution(name, "organization");
    if (org.coverage === "introduction")
      throw Error("Introduction only. Use institution info.");
    const implied = /^black council$/i.test(name)
      ? "Blacks"
      : /^green council$/i.test(name)
        ? "Greens"
        : undefined;
    if (implied && o.faction && sideOf(o.faction) !== implied)
      throw Error("Conflicting council and faction");
    const rows = records({ ...o, faction: implied ?? o.faction }).filter((r) =>
      groupsFor(r).includes(org.name),
    );
    const members = [...new Set(rows.map((r) => r.person))];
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
      pages: [org.page, ...rows.map((r) => r.page)],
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
