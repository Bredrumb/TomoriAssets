import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { mediaFiles, PERSONA_LIMIT } from "./media";

const args = process.argv.slice(2);
const preview = args.includes("--dry-run");
const filters = args.filter((arg) => !arg.startsWith("--"));

for (const { path, size } of mediaFiles()) {
  if (filters.length && !filters.some((filter) => path.includes(filter))) continue;
  if (path.startsWith("release-cards/") && /\.(png|jpe?g)$/i.test(path)) {
    const target = path.replace(/\.[^.]+$/, ".webp");
    const data = await sharp(path).webp({ quality: 90, effort: 6 }).toBuffer();
    if (!preview) writeFileSync(target, data, { flag: "wx" });
    console.log(`${target} (${data.length} bytes). Review the result and move the original outside release-cards/.`);
    continue;
  }
  if (!path.startsWith("personas/") || !path.endsWith(".png")) continue;
  const image = sharp(path);
  const options = { compressionLevel: 9, adaptiveFiltering: true };
  let best = await image.clone().png(options).toBuffer();
  for (let edge = 768; best.length > PERSONA_LIMIT && edge >= 96; edge = Math.floor(edge * 0.85)) {
    const next = await image
      .clone()
      .resize(edge, edge, { fit: "inside", withoutEnlargement: true })
      .png(options)
      .toBuffer();
    if (next.length < best.length) best = next;
  }
  if (best.length < size) {
    console.log(`${preview ? "Preview " : ""}${path} (${size} to ${best.length} bytes)`);
    if (!preview) writeFileSync(path, best);
  }
  if (Math.min(size, best.length) > PERSONA_LIMIT) throw new Error(`${path} still exceeds 1 MiB`);
}
