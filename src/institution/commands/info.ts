import { defineCommand } from "../../core/command.js";

import { institution, hand } from "../directory.js";
export default defineCommand(
  "institution info <name>",
  "Explain responsibilities and limits",
  (_, [name], o) => {
    const e = institution(/^hand$/i.test(name) ? hand : name);
    return {
      data: {
        name: e.name,
        kind: e.kind,
        duties: e.duties,
        coverage: e.coverage,
        ...(e.groups.length ? { organizations: e.groups } : {}),
        ...(o.detail === "detailed" && e.coverage !== "introduction"
          ? {
              ...(e.kind === "office" ? { authority: e.authority } : {}),
              limits: e.limits,
            }
          : {}),
      },
      pages: [e.page],
    };
  },
);
