import { ARCHIVE_LIMIT, mediaFiles, PERSONA_LIMIT } from "./media";

const cards = new Set<string>();
const avatars = new Set<string>();
const voices = new Set<string>();
const requiredFonts = new Set(["fonts/NotoSansJP-Regular.ttf", "fonts/NotoSansJP-Bold.ttf", "fonts/OFL.txt"]);
const errors: string[] = [];
let videoBytes = 0;
let videos = 0;

for (const { path, size } of mediaFiles()) {
  if (!size) errors.push(`Empty file at ${path}`);
  if (requiredFonts.delete(path)) continue;
  if (/^personas\/[a-z0-9_-]+\/(?:(?:sprites|character-reference)\/)?[a-z0-9_-]+\.png$/.test(path)) {
    if (size > PERSONA_LIMIT) errors.push(`${path} exceeds 1 MiB. Run bun run compress-media.`);
    const parts = path.split("/");
    if (parts.length === 3) {
      if (avatars.has(parts[1])) errors.push(`Multiple avatars in personas/${parts[1]}`);
      avatars.add(parts[1]);
    }
  } else if (/^personas\/[a-z0-9_-]+\/voice\/[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*\.(?:wav|flac)$/.test(path)) {
    const stem = path.slice(0, path.lastIndexOf("."));
    if (voices.has(stem)) errors.push(`Multiple voice references for ${stem}`);
    voices.add(stem);
    const limit = path.endsWith(".flac") ? 3 : 1;
    if (size > limit * PERSONA_LIMIT) errors.push(`${path} exceeds ${limit} MiB.`);
  } else if (/^dashboard\/[a-z0-9_-]+-login\.mp4$/.test(path)) {
    videos++;
    videoBytes += size;
  } else if (/^release-cards\/v[0-9]+(?:\.[0-9]+)*[a-z]?\/[a-z0-9_-]+\.(?:webp|gif)$/.test(path)) {
    const version = path.split("/")[1];
    if (cards.has(version)) errors.push(`Multiple release cards for ${version}`);
    cards.add(version);
  } else {
    errors.push(`Unsupported media path ${path}`);
  }
}

for (const path of requiredFonts) errors.push(`Missing ${path}`);
if (!avatars.size) errors.push("No persona avatars found.");
if (!videos) errors.push("No dashboard videos found.");
if (videoBytes > ARCHIVE_LIMIT) errors.push("Dashboard videos exceed the 64 MiB archive limit.");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Checked ${avatars.size} avatars, ${voices.size} voice references, ${videos} dashboard videos, persona artwork, fonts and ${cards.size} release cards.`);
