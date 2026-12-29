import { selectRows } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { directory, institution } from "../directory.js";
export default defineCommand(
  "institution list",
  "Browse organizations, offices and memberships",
  (_, __, o) => {
    const group = o.organization
      ? institution(o.organization, "organization").name
      : undefined;
    const rows = selectRows(
      directory.filter(
        (e) =>
          (!o.type || o.type === e.kind) &&
          (!group || e.groups.includes(group)),
      ),
      o,
    );
    return {
      data: rows.map(({ name, kind, coverage }) => ({ name, kind, coverage })),
      pages: rows.map((e) => e.page),
    };
  },
  (c) => {
    choice(c, "type", ["organization", "office", "membership"]);
    c.option("--organization <name>", "Filter by parent organization");
  },
);
