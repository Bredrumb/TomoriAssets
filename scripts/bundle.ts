import { mkdirSync } from "node:fs";
import { ARCHIVE_LIMIT } from "./media";
import "./checkMedia";

const version = process.argv[2];
if (!/^assets-v[1-9][0-9]*$/.test(version)) throw new Error("Usage: bun run bundle assets-v<number>");
const status = Bun.spawnSync(["git", "status", "--porcelain", "--", "personas", "fonts", "dashboard"]);
if (status.exitCode || status.stdout.length) throw new Error("Commit the persona, font and dashboard files before bundling.");

function sha256(bytes: Uint8Array) {
  return new Bun.CryptoHasher("sha256").update(bytes).digest("hex");
}

async function bundle(group: string, target: string) {
  const name = `${group}.tar.gz`;
  const archive = `dist/${name}`;
  const result = Bun.spawnSync([
    "git",
    "-c",
    "core.autocrlf=false",
    "archive",
    "--format=tar.gz",
    "--mtime=1970-01-01T00:00:00Z",
    `--output=${archive}`,
    `HEAD:${group}`,
  ]);
  if (result.exitCode !== 0) throw new Error(result.stderr.toString());
  const bytes = await Bun.file(archive).bytes();
  if (bytes.length > ARCHIVE_LIMIT) throw new Error(`${name} exceeds TomoriBot's 64 MiB download limit.`);
  const files: Record<string, string> = {};
  for (const [path, file] of await new Bun.Archive(bytes).files()) {
    files[path] = sha256(await file.bytes());
  }
  return {
    url: `https://github.com/Bredrumb/TomoriAssets/releases/download/${version}/${name}`,
    sha256: sha256(bytes),
    target,
    files,
  };
}

mkdirSync("dist", { recursive: true });
const manifest = {
  version,
  personas: await bundle("personas", "src/db/seed/catalog/personas"),
  fonts: await bundle("fonts", "assets/fonts"),
  dashboard: await bundle("dashboard", "src/web/dashboard/assets"),
};
await Bun.write("dist/assets.manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Prepared ${version} in dist/.`);
