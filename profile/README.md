# Profile README generator

Generates the root `README.md` **and** every animated SVG tile it embeds.
Runs daily via `.github/workflows/profile.yml` (or on demand with workflow_dispatch).

## Run locally

```sh
cd profile
npm ci
GH_TOKEN=$(gh auth token) node src/index.mjs   # fetch live data, render tiles, write ../README.md
node src/index.mjs --offline                   # render from data/stats.json + cached icons
node src/index.mjs --only=project-             # re-render tiles whose key starts with a prefix (README untouched)
npm test
```

Output: `dist/cards/<key>.svg` (loud, theme-independent tiles) or `<key>-{light,dark}.svg`
(neutral tiles), plus the generated root `README.md`. All committed. Stale tiles are deleted.

## Edit the content

- `data/profile.json`: identity, `now`, experience, education, certifications, projects, socials,
  `skillicons`, `wakatime`, `linkedin` deep links, `cv` (a "Download CV" button appears when set),
  `oss.exclude` (public repos never shown on the open-source card).
- `templates/README.md`: page layout. `<!-- tiles: X -->` expands to every tile in group/key `X`,
  each wrapped in `<a href>`. Every tile must be placed somewhere or the build fails.
  **Edit the template, never README.md.**
- Live data (GitHub GraphQL, ilramdhan.dev sitemap, WakaTime public all-time stats) is cached in
  `data/stats.json`. Any source that fails falls back to its previous snapshot value.

New repos (Recently shipped) and new blog posts get their own linked tiles automatically.

## Links

SVGs are loaded through `<img>`, where links inside the SVG do nothing. So every clickable item is
its own SVG wrapped in `<a href>` in the README. GitHub's sanitizer strips `target="_blank"`, so
links open in the same tab (cmd/ctrl-click opens a new one). That is a GitHub limit; don't fight it.

## Design system

`src/render/theme.mjs` holds every token:

- Radii are concentric: `card 36 −(pad 20)→ tile 16 −(inset 10)→ chip 6`, pill = h/2, heatmap cell 2.
  All shapes are continuous-curvature squircles from `sq()` / `sqPath()` in `src/render/svg.mjs`.
  A test fails if a card file writes a raw `rx=`.
- Gutter: each SVG carries 8px of transparent padding, so tiles placed side by side or stacked
  meet with an even 16px gap. README widths are fractions of a 900-unit row (100/50/33.33/25%).
- Colour: loud cards get one signature colour (same in both themes); neutral cards follow
  the GitHub theme and carry one accent from their group (`LOUD`, `GROUP`, `PAL`).
- Type: Bricolage Grotesque (display), Inter (text), JetBrains Mono (labels). OFL; subset per tile.
- Motion (CSS only, played once, `prefers-reduced-motion` disables all): digit-roll odometers
  (`rollNumber`), bar grow/sweep, line draw + area fade, ring draw, diagonal heatmap cascade,
  timeline draw + dot pops, a single name shimmer, pulsing status dot, seeded shape pops/drifts.

## Add a tile

Create `src/cards/<name>.mjs` exporting `tiles(ctx) -> [{ key, slot, group?, href?, alt, draw(theme) }]`
where `draw` returns `{ w, h, body, decor?, bg, stroke?, title }`; register it in `src/cards/index.mjs`
and place its group in `templates/README.md`.

Rules the tests enforce: no `<script>`, `<foreignObject>`, `<image>` or external URLs in tiles, a
`<title>`, ≤150 KB each, no timestamps, every list tile linked, no emoji / `target=` in README.

## Icons

Tech-stack icons come from skillicons.dev at build time, are sanitized (`src/icons.mjs`: no images,
scripts, handlers or external refs, ids namespaced) and cached in `assets/icons/skillicons/`
(committed) so offline builds work. Social glyphs are simple-icons paths (CC0) in `assets/icons/socials.json`.

## Secrets

`secrets.PROFILE_TOKEN` (classic PAT with `repo` + `read:user`) includes private contribution
counts; it falls back to `github.token` (public data only). Private repo names never appear.
