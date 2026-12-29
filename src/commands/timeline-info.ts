import { register } from "../cli.js";
import { find } from "../catalog.js";
import { history, eventRow, eventPages, visible } from "../history.js";
import { timed } from "../timeline.js";
register(
  "timeline info <event>",
  "Look up an event and its dating evidence",
  (db, [name], o) => {
    const e = find(history(db, { ...o, at: undefined }), name);
    if (!visible(e.episode, o)) return { data: { event: "Unknown" } };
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
