# Market Questions by Ernesto

Short animated answers to one financial market question at a time, posted on 
on my LinkedIn profile:

https://www.linkedin.com/in/ernesto-burzi%C4%87-a19b36276/

Each episode uses real data, shows its source and method and is rendered from plain
JavaScript: Node for the analysis, an HTML canvas for the animation, Playwright and
ffmpeg for the export.


## Disclaimer

This is a personal project. All views are my own. No affiliation or endorsement
by any organization. Nothing discussed in the episodes constitutes investment advice.
The content is provided for information and educational purposes.


## How it works

Every frame is a pure function of time: `drawFrame(ctx, t)`. The same `t` always
produces the same picture, so the browser preview and the exported video come from
identical code.

```
data/raw/            FRED CSVs (not committed, see "Data")
data/processed/      analysis output per episode (not committed)
analysis/            one analysis script per episode
template/            signature style: colours, type, layout, six-part sequence, end card
episodes/epXX/       scene.js: the only file that changes per episode
player/              browser preview with a time scrubber
scripts/             fetch data, local server, frame capture, MP4 encode
```

## Run it

Requirements: Node 20+, ffmpeg on your PATH.

```bash
npm install
npx playwright install chromium
npm run fetch-data                 # downloads FRED series into data/raw/
node analysis/ep01-best-days.js    # writes data/processed/ep01.json
npm run preview                    # open the printed URL, scrub through the episode
npm run render                     # frames -> out/ep01/ep01.mp4
```

Without processed data, the player shows deterministic demo data so the pipeline can be tested.

**Font:** "Renders with Segoe UI on Windows; other systems use a fallback font.


## Data

Raw and processed data are not committed. Several series (e.g. Nasdaq indices on FRED)
are copyrighted by their providers. Run `npm run fetch-data` to download them yourself
and respect each source's terms. Every episode names its exact series, its type
(price vs. total return) and the source on the end card.


## Licence

- **Code** (template, scripts, analysis, player): [MIT](LICENSE).
- **Content**: post texts, rendered videos, episode scripts and captions, the series name and visual 
identity are copyright of the author, all rights reserved. They are not covered by the MIT licence.


## Contributions

This is a personal series, so I'm not accepting pull requests or issues at the moment.
You're welcome to fork the code and build your own.


