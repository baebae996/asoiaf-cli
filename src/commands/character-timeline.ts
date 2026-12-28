import { register, range } from "../cli.js";
import { events } from "../data.js";
register(
  "character timeline <name>",
  "List dated milestones and credited appearances",
  (db, [name], o) => {
    const p = db.person(name);
    const data: { year: number | string; event: string }[] = [];
    if (p.birth) data.push({ year: p.birth, event: "Birth" });
    {
      for (const [year, ids, event] of events)
        if ((db.canon === "show" || year <= 103) && ids.includes(p.id))
          data.push({ year, event });
    }
    const selected = data.filter(
      (e) =>
        Number(e.year) >= (o.from ?? 0) && Number(e.year) <= (o.to ?? Infinity),
    );
    if (!o.from && !o.to)
      for (const ep of p.episodes ?? [])
        selected.push({ year: ep, event: "Appearance" });
    return { data: selected, pages: [p.page] };
  },
  range,
);
