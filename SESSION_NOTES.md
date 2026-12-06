# Session notes

## 2026-12-06 — Session 2: repo scaffold and pipeline test

### Status
- GitHub repo `market-questions` created (private for now, MIT, SHA-1, Node .gitignore) and cloned to
  `C:\Users\admin\Projects\market-questions`. VS Code runs in Windows mode (not WSL).
- Toolchain on Windows: Node 24.18, Git 2.54, ffmpeg 9.1 (VS Code needed a restart to see ffmpeg on PATH).
- Scaffold in place: `template/` (style, easing, components, six-part sequence), `player/` (preview with
  scrubber), `scripts/` (serve, capture, encode, fetch-data), `episodes/ep01/scene.js` on demo data,
  `analysis/ep01-best-days.js` as an empty skeleton.
- Full pipeline works end to end: `npm run preview` and `npm run render` -> `out/ep01/ep01.mp4` (demo data).

### Decisions
- **Open source:** code under MIT; content (post texts, videos, captions, series name, visual identity)
  all rights reserved, stated in the README. No contributions (Issues/PRs off). Repo goes public with ep01.
- **Data:** raw and processed data are not committed (Nasdaq data is copyrighted); `npm run fetch-data` recreates them.
  Rendered frames and MP4s stay out of Git.
- **Encode step in Node** (`scripts/encode.js`) instead of `encode.sh`, so everything runs in PowerShell.
- **Line endings:** `.gitattributes` normalises to LF.
- **Colour scheme:** default theme `navy` (bg `#0E1A2B`, text `#EEF2F6`, muted `#8B9BB0`) with one warm
  orange accent `#FF8A3D`. Alternatives `slate`, `dark`, `light` stay in `style.js` for topics that suit them.
- **Changelog:** none for now. Git history + these notes cover repo changes; episodes are self-contained.
  Tag each published episode (`git tag ep01`) so the exact published version can be re-rendered.

### Still open
- Series name (candidates: "Market Questions", "One Chart, One Question", "Ask the Data").
- Typeface (file goes to `template/fonts/SeriesFont.woff2`; check licence before committing).
- Name to publish under in the README content licence (currently "© E").

### Next (new chat: Episode 01)
1. E: `npm run fetch-data` (NASDAQCOM, NASDAQXCMP into `data/raw/`).
2. E: analysis step 1, loader + cleaning, in plain English first, then code.
3. Analysis steps 2–7, then replace demo data in `scene.js` and design the twist animation.
4. After ep01: rewrite README, decide series name and font, tag `ep01`, make the repo public.
