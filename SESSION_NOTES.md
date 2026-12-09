# Session notes

**Context for next chat**
- 23 Nov 2026 spike verified as real (Nasdaq +6.5% on Nvidia reinstating Jensen Huang); data correct
- Template edits this session: seriesHeader() shared by question and end card; endCard() takes optional `cta`;
  sequence.js passes ep.number to questionCard(); axis labels larger/brighter
- scene.js: chart narrowed to w 660 with a label column on the right; results table above the chart
  builds up per phase; checkCaptions() warns if hand-written caption numbers drift from ep01.json
- Claude can access the repo folder on the laptop directly (access has to be granted again in each new chat)

## Session 4: 8 Dec 2026

**Decision (8 Dec), superseded later that session:** ep01 now covers best/worst/both; ep02 = why (clustering).

**Status**
- Analysis frozen (ep01-best-days.js); data cutoff END_DATE = 2026-11-30 (month-end convention for all episodes)
- Added missed-worst and missed-both scenarios, with a combined-scenario validation
- scene.js built on real data; preview reviewed in three rounds; demo render next

**Decisions**
- ep01 story: best vs. worst vs. both. Question: "If you had to miss either the market's 10 best days or its 10 worst, which would make the bigger difference?"
- Results relative to staying invested: −62% / +174% / +5%; no absolute price-index values
- ep02 (new): why: clustering of best and worst days, panic selling
- Series signature: "MARKET QUESTIONS" (orange) + "by Ernesto · Episode N" on question card and end card
- Template timing: guess 3.5 s, twist 6.5 s, end card 2.5 s → total 34.5 s (blueprint said 35 s)
- Accent colour also used for the series header (only on non-chart cards)
- End card: question + separate CTA line ("Tell me in the comments.")
- Future episodes get their own analysis script; shared functions go to analysis/lib/

**Next steps**
1. Add Inter as template/fonts/SeriesFont.woff2; npm run render
2. Write post text (~80 words, ends with a question; links in first comment)
3. Check the FRED citation (TODO in scene.js) and the Nasdaq licence note
4. Update the blueprint (timing, story, ep02, signature, data cutoff rule)
5. Publish; tag ep01; make repo public

## Session 3 — 7–8 Dec 2026

**Status**
- Data fetched (NASDAQCOM 1971-02-05 → 2026-12-04; NASDAQXCMP 2003-09-25 → 2026-12-04)
- E wrote analysis steps 1–7 in analysis/ep01-best-days.js; data/processed/ep01.json written
- Validations in place: compounding identity, date alignment, duplicates, finite/length checks on output

**Decisions**
- Holiday gaps: drop empty/"." rows, no forward-fill (unit = trading day; filler days would distort day counts and the ±N clustering window)
- Excluded NASDAQCOM 2019-04-19 (Good Friday, market closed, stale value)
- Missed days earn 0% (cash, no interest/costs); state this in the method line
- Clustering: top-30 best vs top-30 worst, ±5 trading days, with random-day baseline

**Results (provisional, pending the spike check)**
- Missing 10 best days: −61.6% (20: −81.2%, 30: −89.8%), price index 1971–2026
- 15/30 best days within ±5 trading days of a top-30 worst day; baseline 1.6% (~31× chance)
- Cross-check vs total return 2003–2026: reductions match within 0.02 pp; clustering identical

**Next steps**
1. Verify late-Nov 2026 extreme days; add a spike/reversal check
2. Remove hard-coded commonEnd date and duplicate length check; use true minus sign in headline
3. Update blueprint: NASDAQXCMP starts 2003-09-25
4. Replace demo data in scene.js, write captions, design the twist animation together
5. Choose series name and typeface; check licence/citation before publishing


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
