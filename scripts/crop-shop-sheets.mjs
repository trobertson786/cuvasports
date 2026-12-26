// Cuts each 2 x 2 concept sheet in assets/merch-concepts into /public/images/shop.
import sharp from "sharp";
import { existsSync } from "node:fs";
const sheets = {
  a: ["softshell", "trousers", "trainers", "football"],
  b: ["hoodie-navy", "tshirt", "sweatshirt", "cricket-jumper"],
  c: ["hoodie-oxblood", "hoodie-green", "touchline-coat", "cricket-bat"],
  d: ["cricket-ball", "scarf", "cap", "press-box-set"],
};
for (const [key, ids] of Object.entries(sheets)) {
  const src = `assets/merch-concepts/sheet-${key}.png`;
  if (!existsSync(src)) { console.log("missing", src); continue; }
  const { width } = await sharp(src).metadata();
  const half = Math.floor(width / 2);
  await Promise.all(ids.map((id, i) =>
    sharp(src)
      .extract({ left: (i % 2) * half, top: Math.floor(i / 2) * half, width: half, height: half })
      .resize(900, 900, { kernel: "lanczos3" })
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(`public/images/shop/${id}.jpg`)));
}
