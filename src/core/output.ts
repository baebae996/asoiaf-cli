import { writeFileSync } from "node:fs";
import { render, type Result } from "../render/index.js";
export async function output(
  results: Result[],
  o: { format: string; output?: string },
) {
  for (const r of results) {
    if (r.map && ["png", "svg"].includes(o.format)) {
      if (!o.output && o.format === "png")
        throw Error("PNG requires -o <file>");
      const { draw } = await import("../render/cartography.js");
      const image = await draw(r.map, o.format);
      if (o.output) writeFileSync(o.output, image);
      else console.log(image.toString());
      return;
    }
    if (o.format === "png") throw Error("PNG requires a map query");
    delete r.map;
    delete r.pages;
  }
  const out = render(results, o.format);
  if (o.output) writeFileSync(o.output, out + "\n");
  else console.log(out);
}
