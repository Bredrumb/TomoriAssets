# TomoriAssets

TomoriBot downloads preset artwork and fonts from numbered releases of this repository.
Each bot version pins a manifest with SHA-256 checksums. Release cards go directly on the
corresponding [TomoriBot release](https://github.com/Bredrumb/TomoriBot/releases).

## Contribute art

Use Bun 1.4.5. Run `bun install --frozen-lockfile` once, then add your files.

- Put one PNG avatar directly in `personas/<preset>/`. Put expressions in `sprites/`
  and the full-body image in `character-reference/` inside that folder. Each PNG can be
  up to 1 MiB. Use lowercase letters, digits, underscores and hyphens for names.
- Put one WebP or GIF in `release-cards/v<version>/`. Merge the card before deployment.
  In TomoriBot's release notes, put `![Release Picture](card.webp)` on its own line
  with the actual file name. A card needs no bundle release.

Run `bun run check-media-size`. To preview compression, run
`bun run compress-media --dry-run personas/default`. Remove `--dry-run` to write the
result. The command tries lossless PNG compression before downscaling oversized art.
For release cards it converts PNG and JPEG originals to WebP. Check the result and move
the source outside `release-cards/` before committing.

To try new artwork locally, run `bun run setup:assets` in TomoriBot and copy your test
files into `src/db/seed/catalog/personas/<preset>/`. Keep your originals here.
Submit the art first. Once a maintainer publishes the bundle, include its manifest
with any new sprite or character reference declarations in TomoriBot.

## Publish a bundle

From a clean checkout of the reviewed commit on `main`, choose the next unused tag.
For example, the first release uses these commands.

```sh
bun run bundle assets-v1
gh release create assets-v1 dist/personas.tar.gz dist/fonts.tar.gz dist/assets.manifest.json --target "$(git rev-parse HEAD)" --title assets-v1 --notes "Preset artwork and Noto Sans JP fonts for TomoriBot."
```

Copy the exact `dist/assets.manifest.json` into the TomoriBot root. Test a clean install
with `bun run setup:assets` followed by `bun run check-seed-catalogs` there.
Keep published archives and tags available. A replacement needs a new version because
older bot installations still check the original hashes.

## Licenses

The original project [license](LICENSE) accompanies the extracted media and tooling.
Noto Sans JP ships under the [SIL Open Font License](fonts/OFL.txt). Keep that file
with both font weights.
