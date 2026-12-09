// Episode 01: missing the 10 best vs the 10 worst days.
// The only file that changes per episode. Content + chart drawing, nothing else.
import { colors, layout, font } from '../../template/style.js';
import { progress, easeInOutCubic } from '../../template/easing.js';
import * as C from '../../template/components.js';

// Loads the analysis output (data/processed/ep01.json, written by analysis/ep01-best-days.js).
// Falls back to DEMO data if the file is missing, so the pipeline can still be tested.
export async function load() {
  try {
    const res = await fetch('/data/processed/ep01.json');
    if (res.ok) {
      const data = await res.json();
      checkCaptions(data);
      return { ...data, demo: false };
    }
  } catch { /* fall through */ }
  return demoData();
}

// Sub-timeline inside the template's parts: eased 0 -> 1 between two clock times (seconds).
const phase = (t, a, b) => easeInOutCubic(progress(t, a, b));

// Relative change in whole percent, without sign: 0.743 -> 74, -0.616 -> 62.
const pctAbs = (x) => Math.abs(Math.round(x * 100));

export const episode = {
  number: 1,
  question: 'Miss the 10 best\nor 10 worst days \u2014\nwhich matters more?',
  guess: 'Take a guess before the reveal…',

  // Captions (seconds). The template shows the latest one until the next starts.
  // Template parts: build 6.5-19.5, reveal 19.5-25.5, twist 25.5-32 (template/style.js).
  // Numbers are written by hand; checkCaptions() warns in the console if they drift from ep01.json.
  captions: [
    { at: 7,    text: 'Nasdaq Composite. Daily closes, Feb 1971 – Nov 2026.' },
    { at: 10.5, text: 'Staying invested the whole time.' },
    { at: 13,   text: 'Miss just the 10 best days: 62% less than staying invested.' },
    { at: 20,   text: 'Miss the 10 worst days instead: 174% more.' },
    { at: 25.7, text: 'But the best and worst days often occur close together..' },
    { at: 28.3, text: 'Miss both: just 5% more than staying invested.' },
  ],

  end: {
    episode: 1,
    question: 'Which market question should I answer next?',
    cta: 'Tell me in the comments.',
    // TODO before publishing: confirm against the citation shown on the FRED series page.
    source: 'Source: Nasdaq, Inc., NASDAQ Composite Index [NASDAQCOM], retrieved from FRED, '
          + 'Federal Reserve Bank of St. Louis; https://fred.stlouisfed.org/series/NASDAQCOM, Dec 7, 2026. '
          + 'Price index (excl. dividends). '
          + 'Not investment advice. ',
  },

  // The template gives us s.alpha (chart fade) and s.t (clock); phase() splits the parts into steps.
  drawChart(ctx, s, data) {
    const { full, minusBest10, minusWorst10, minusBoth10 } = data.series;
    const t = s.t;
    const scale = getScale(data.series);
    const end = full.length - 1;

    C.axis(ctx, scale, {
      alpha: s.alpha,
      xLabels: [
        { at: 0, text: data.range.start.slice(0, 4) },
        { at: end, text: data.range.end.slice(0, 4) },
      ],
    });

    // Step timings (seconds).
    const pFull  = phase(t, 6.8, 11.5);   // staying invested draws itself
    const pBest  = phase(t, 13, 18);      // missed best days
    const pWorst = phase(t, 19.8, 22.8);  // missed worst days (the reveal)
    const dim    = phase(t, 25.5, 26.3);  // best/worst lines step back for the twist
    const pBoth  = phase(t, 28.3, 30);    // missed both (the twist)

    // Opacity of best/worst lines: full strength, then faint during the twist.
    const faded = 1 - 0.8 * dim;

    // Lines, back to front.
    ctx.globalAlpha = s.alpha * faded;
    if (pBest > 0) C.line(ctx, minusBest10, scale, { p: pBest, color: colors.muted, width: 4 });
    if (pWorst > 0) {
      // During the twist the orange "worst" line cross-fades to faint grey,
      // so the only orange line left is "both missed".
      ctx.globalAlpha = s.alpha * (1 - dim);
      C.line(ctx, minusWorst10, scale, { p: pWorst, color: colors.accent, width: 5 });
      ctx.globalAlpha = s.alpha * 0.2 * dim;
      C.line(ctx, minusWorst10, scale, { p: pWorst, color: colors.muted, width: 4 });
    }
    ctx.globalAlpha = s.alpha;
    C.line(ctx, full, scale, { p: pFull, color: colors.fg, width: 4 });
    if (pBoth > 0)  C.line(ctx, minusBoth10,  scale, { p: pBoth,  color: colors.accent, width: 4 });

    // Labels in a column right of the chart. A label fades in as its line reaches the end.
    const appear = (p) => progress(p, 0.9, 1);
    endLabels(ctx, scale, s.alpha, [
      { value: full[end],         text: 'stayed invested', color: colors.fg,     alpha: appear(pFull) },
      { value: minusBest10[end],  text: '10 best missed',  color: colors.muted,  alpha: appear(pBest) * faded },
      { value: minusWorst10[end], text: '10 worst missed', color: dim > 0.5 ? colors.muted : colors.accent, alpha: appear(pWorst) * faded },
      { value: minusBoth10[end],  text: 'both missed',     color: colors.accent, alpha: appear(pBoth) },
    ]);

    // Results table above the chart. Each cell appears with its line, so the table
    // builds up: -62% (build), +174% (reveal), +5% (twist). Orange follows the story's focus.
    const v = data.endValues;
    resultTable(ctx, s.alpha, [
      { value: `\u2212${pctAbs(v.minusBest10 / v.full - 1)}%`, label: '10 best missed',
        color: colors.muted, alpha: appear(pBest) },
      { value: `+${pctAbs(v.minusWorst10 / v.full - 1)}%`, label: '10 worst missed',
        color: dim > 0.5 ? colors.muted : colors.accent, alpha: appear(pWorst) },
      { value: `+${pctAbs(v.minusBoth10 / v.full - 1)}%`, label: 'both missed',
        color: colors.accent, alpha: appear(pBoth) },
    ]);

    ctx.globalAlpha = 1;
  },
};

// Chart area for this episode: narrower than the template default, leaving a label column on the right.
const AREA = { ...layout.chart, w: 660 };
const LABEL_X = AREA.x + AREA.w + 18;
const LABEL_GAP = 36;   // minimum vertical distance between labels (px)

// Shared log scale covering every line. Computed once: the data never changes between frames.
let scaleCache = null;
function getScale(series) {
  if (!scaleCache) {
    let yMin = Infinity, yMax = -Infinity;
    for (const values of [series.full, series.minusBest10, series.minusWorst10, series.minusBoth10]) {
      for (const v of values) { yMin = Math.min(yMin, v); yMax = Math.max(yMax, v); }
    }
    scaleCache = C.makeScale({ xMin: 0, xMax: series.full.length - 1, yMin, yMax, log: true, area: AREA });
  }
  return scaleCache;
}

// Draws labels at the height of each line's end, pushed apart so they never overlap.
// Positions are computed for all labels (visible or not), so nothing jumps when one fades in.
function endLabels(ctx, scale, chartAlpha, labels) {
  const placed = labels
    .map((l) => ({ ...l, y: scale.y(l.value) }))
    .sort((a, b) => a.y - b.y);
  for (let i = 1; i < placed.length; i++) {
    placed[i].y = Math.max(placed[i].y, placed[i - 1].y + LABEL_GAP);
  }
  ctx.font = font(28, 600);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (const l of placed) {
    if (l.alpha <= 0) continue;
    ctx.globalAlpha = chartAlpha * l.alpha;
    ctx.fillStyle = l.color;
    ctx.fillText(l.text, LABEL_X, l.y);
  }
  ctx.globalAlpha = chartAlpha;
}

// Three equal columns above the chart: big number, small label underneath.
// "vs. staying invested" is written once, as a small heading, so the cells stay short.
function resultTable(ctx, chartAlpha, cells) {
  const x0 = layout.margin, colW = (1080 - 2 * layout.margin) / cells.length;
  const valueY = 210, labelY = 250;
  if (cells[0].alpha > 0) {
    ctx.globalAlpha = chartAlpha * cells[0].alpha;
    ctx.font = font(26, 500);
    ctx.fillStyle = colors.muted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('vs. staying invested', x0, 130);
  }
  cells.forEach((c, i) => {
    if (c.alpha <= 0) return;
    const x = x0 + i * colW;
    ctx.globalAlpha = chartAlpha * c.alpha;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = font(72, 700);
    ctx.fillStyle = c.color;
    ctx.fillText(c.value, x, valueY);
    ctx.font = font(26, 500);
    ctx.fillStyle = colors.muted;
    ctx.fillText(c.label, x, labelY);
  });
  ctx.globalAlpha = chartAlpha;
}

// Warns (browser console) if a hand-written caption number no longer matches the analysis.
function checkCaptions(data) {
  const v = data.endValues;
  const expected = {
    best:  `${pctAbs(v.minusBest10 / v.full - 1)}% less`,
    worst: `${pctAbs(v.minusWorst10 / v.full - 1)}% more`,
    both:  `${pctAbs(v.minusBoth10 / v.full - 1)}% more`,
  };
  const text = episode.captions.map((c) => c.text).join(' ');
  for (const [name, phrase] of Object.entries(expected)) {
    if (!text.includes(phrase)) console.warn(`[ep01] Caption for "${name}" should say "${phrase}"`);
  }
}

// Deterministic fake data (seeded), so every preview/render is identical.
function demoData() {
  let seed = 42;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const full = [100], minusBest10 = [100], minusWorst10 = [100], minusBoth10 = [100];
  for (let i = 1; i < 600; i++) {
    const r = (rand() - 0.47) * 0.04;
    const big = r > 0.018, bad = r < -0.018;
    full.push(full[i - 1] * (1 + r));
    minusBest10.push(minusBest10[i - 1] * (1 + (big ? 0 : r)));
    minusWorst10.push(minusWorst10[i - 1] * (1 + (bad ? 0 : r)));
    minusBoth10.push(minusBoth10[i - 1] * (1 + (big || bad ? 0 : r)));
  }
  const last = (a) => a[a.length - 1];
  return {
    demo: true,
    range: { start: '1971-02-05', end: '2026-11-30' },
    series: { full, minusBest10, minusWorst10, minusBoth10 },
    endValues: { full: last(full), minusBest10: last(minusBest10),
                 minusWorst10: last(minusWorst10), minusBoth10: last(minusBoth10) },
  };
}
