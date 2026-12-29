import { selectRows } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";

import { house } from "../../core/catalog.js";
const claims: Record<string, string[][]> = {
  Targaryen: [
    ["rhaenyra", "Daughter", "Designated heir of Viserys I", "Contested"],
    [
      "aegon",
      "Son",
      "Eldest surviving son of Viserys I under male preference",
      "Contested",
    ],
  ],
  Velaryon: [
    [
      "luke",
      "Legal grandson",
      "Named heir to Driftmark by Corlys",
      "Paternity challenged",
    ],
    ["vaemond", "Brother", "Claim through the male line", "Rival claimant"],
  ],
  Hightower: [["ormund", "Son", "Recorded successor of Hobert", "Historical"]],
  Strong: [
    ["harwin", "Elder son", "Heir of Lyonel Strong", "Historical"],
    ["larys", "Younger son", "Younger brother of Harwin", "Historical"],
  ],
};
export default defineCommand(
  "house succession <house>",
  "Explain documented heirs and competing claims",
  (db, [name], o) => {
    const h = house(name);
    const list = (claims[h.name] ?? []).filter(([id]) =>
      db.people.some((p) => p.id === id),
    );
    return {
      data: selectRows(list, o).map(([id, relation, basis, status]) => ({
        claimant: db.byId(id).name,
        relation: db.canon === "book" && id === "vaemond" ? "Nephew" : relation,
        basis:
          db.canon === "book" && id === "ormund"
            ? "Successor of Otto's elder brother"
            : basis,
        status,
      })),
      pages: ["House " + h.name],
      notes: [
        "Recorded claims at the relevant succession. Competing claims have no agreed order.",
      ],
    };
  },
);
