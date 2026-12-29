import { register } from "../cli.js";
import { find } from "../catalog.js";
import { history, eventRow, eventPages } from "../history.js";
import { timed } from "../timeline.js";
register(
  "timeline info <event>",
  "Look up an event and its dating evidence",
  (db, [name], o) => {
    const rows = history(db, o);
    let e;
    try {
      e = find(rows, name);
    } catch (error) {
      if (
        o.at &&
        error instanceof Error &&
        error.message.startsWith("No match")
      )
        return { data: { event: "Unknown" } };
      throw error;
    }
    return {
      data: {
        ...eventRow(e),
        summary: e.summary,
        ...(o.detail === "detailed" ? { people: e.people, basis: e.page } : {}),
      },
      pages: eventPages([e]),
    };
  },
  timed,
);
