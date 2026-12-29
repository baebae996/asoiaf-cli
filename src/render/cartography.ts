import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Place } from "../map/places.js";
import { point } from "../map/spatial.js";
export interface MapView {
  title: string;
  pins: Place[];
  zoom?: string;
}
export async function draw({ title, pins, zoom }: MapView, format: string) {
  if (!pins.length) throw Error("No verified map markers");
  const path = process.env.ASOIAF_MAP;
  if (!path)
    throw Error(
      "Set ASOIAF_MAP to the local map_natural.jpg from https://www.sermountaingoat.co.uk/map/versions/map_natural.jpg (CC BY-NC-SA 3.0)",
    );
  const bytes = readFileSync(path);
  if (
    createHash("sha256").update(bytes).digest("hex") !==
    "e13206937b1e7a49952353f2cc44a9cdc460f5f2382e1db7c2e0e04a298dd9f4"
  )
    throw Error("Unrecognized map edition. Use the original map_natural.jpg.");
  const { default: sharp } = await import("sharp");
  const xs = pins.map((p) => point(p)[0]),
    ys = pins.map((p) => point(p)[1]);
  const range = (a: number[]) => Math.max(...a) - Math.min(...a);
  const size = Math.max(
    zoom === "continent" ? 1150 : zoom === "local" ? 120 : 320,
    range(xs) + 60,
    range(ys) + 60,
  );
  const origin = (a: number[]) =>
    Math.max(
      0,
      Math.min(2000 - size, (Math.max(...a) + Math.min(...a) - size) / 2),
    );
  const left = origin(xs),
    top = origin(ys),
    px = (n: number) => Math.floor((n * 4642) / 2000);
  const bg = await sharp(bytes)
    .extract({
      left: px(left),
      top: px(top),
      width: px(size),
      height: px(size),
    })
    .resize(920)
    .jpeg({ quality: 92 })
    .toBuffer();
  const esc = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  const img = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1330" height="1020" font-family="sans-serif" fill="#fcf2d7">
<rect width="1330" height="1020" fill="#182c37"/><image x="20" y="20" width="920" height="920" xlink:href="data:image/jpeg;base64,${bg.toString("base64")}"/>
<text x="65" y="75" font-size="28" stroke="#182c37" stroke-width="1">↑ N</text>
<text x="963" y="65" font-size="19" fill="#ebbd78">HOUSE OF THE DRAGON</text>
<text x="963" y="112" font-size="18">${esc(title)}</text>
${pins
  .map((p, i) => {
    const [x, y] = point(p);
    return `<g transform="translate(${20 + ((x - left) * 920) / size} ${20 + ((y - top) * 920) / size})"><circle r="13" fill="${i ? "#254c68" : "#982f26"}" stroke="white" stroke-width="2"/><text text-anchor="middle" y="5" font-size="15">${i + 1}</text></g><text x="965" y="${165 + 34 * i}" font-size="18">${i + 1}   ${esc(p.name)}</text>`;
  })
  .join("")}
<text x="965" y="875" font-size="16">Approximate markers only</text><text x="965" y="905" font-size="16">Speculative geography • No borders</text>
<text x="20" y="970" font-size="16">Cropped and annotated from theMountainGoat / Tear • World © George R. R. Martin • https://www.sermountaingoat.co.uk/map/</text>
<text x="20" y="995" font-size="16">CC BY-NC-SA 3.0 • https://creativecommons.org/licenses/by-nc-sa/3.0/</text></svg>`;
  return format === "png"
    ? sharp(Buffer.from(img)).png().toBuffer()
    : Buffer.from(img);
}
