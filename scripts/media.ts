import { lstatSync } from "node:fs";

export const PERSONA_LIMIT = 1024 * 1024;
export const ARCHIVE_LIMIT = 64 * 1024 * 1024;

export function mediaFiles() {
  const result = Bun.spawnSync([
    "git",
    "ls-files",
    "-z",
    "--cached",
    "--others",
    "--exclude-standard",
    "--",
    "personas",
    "release-cards",
    "fonts",
    "dashboard",
  ]);
  if (result.exitCode !== 0) throw new Error(result.stderr.toString());
  return result.stdout
    .toString()
    .split("\0")
    .filter(Boolean)
    .flatMap((path) => {
      const info = lstatSync(path, { throwIfNoEntry: false });
      if (!info) return [];
      if (!info.isFile()) throw new Error(`Expected a regular file at ${path}`);
      return [{ path, size: info.size }];
    });
}
