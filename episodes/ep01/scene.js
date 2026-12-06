// Episode 01 — "What happens if you miss the 10 best days?"
// The only file that changes per episode. Content + chart drawing, nothing else.
import { colors, layout } from '../../template/style.js';
import * as C from '../../template/components.js';

// Loads the analysis output. Until analysis/ep01-best-days.js exists and has run,
// we draw DEMO data so the pipeline (preview -> capture -> encode) can be tested.
export async function load() {
  try {
    const res = await fetch('/data/processed/ep01.json');
    if (res.ok) return { ...(await res.json()), demo: false };
  } catch { /* fall through */ }
  return demoData();
}

export const episode = {
  number: 1,
  question: 'What happens if you miss the 10 best days?',
  guess: 'Take a guess before the reveal.',

  // Placeholder captions (seconds). Rewrite once the real numbers are in.
  captions: [
    { at: 5.5,  text: 'Nasdaq Composite, daily closes, price index.' },
    { at: 11,   text: 'Fully invested, the whole time.' },
    { at: 20.5, text: 'Now remove just the 10 best days.' },
    { at: 26.5, text: 'Twist: most best days sit right next to the worst ones.' },
  ],

  end: {
    episode: 1,
    question: 'Did the result surprise you?',
    source: 'Data: Nasdaq OMX Group, NASDAQ Composite Index [NASDAQCOM], retrieved from FRED, '
          + 'Federal Reserve Bank of St. Louis. Price index, not total return. Not investment advice. '
          + '(TODO: replace with FRED\'s exact suggested citation.)',
  },

  // s.build / s.reveal / s.twist run 0 -> 1 during their parts; s.alpha is the chart fade.
  drawChart(ctx, s, data) {
    const { full, minusBest } = data.series;
    const all = [...full, ...minusBest];
    const scale = C.makeScale({
      xMin: 0, xMax: full.length - 1,
      yMin: Math.min(...all), yMax: Math.max(...all), log: true,
    });

    C.axis(ctx, scale, {
      alpha: s.alpha,
      xLabels: [
        { at: 0, text: data.range.start.slice(0, 4) },
        { at: full.length - 1, text: data.range.end.slice(0, 4) },
      ],
    });

    // Build: fully invested line draws itself
    ctx.globalAlpha = s.alpha;
    const pen = C.line(ctx, full, scale, { p: s.build, color: colors.fg });

    // Reveal: "missing the best days" line appears in the accent colour
    if (s.reveal > 0) {
      C.line(ctx, minusBest, scale, { p: s.reveal, color: colors.accent, width: 5 });
      C.bigNumber(ctx, data.headline, {
        x: layout.chart.x, y: layout.chart.y - 40, alpha: s.reveal * s.alpha,
      });
    }

    // Twist: placeholder emphasis (e.g. mark clustered days). Design this together.
    if (s.twist > 0) {
      ctx.globalAlpha = s.alpha * s.twist;
      ctx.fillStyle = colors.accent;
      ctx.beginPath();
      ctx.arc(pen.x, pen.y, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
};

// Deterministic fake data (seeded), so every preview/render is identical.
function demoData() {
  let seed = 42;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const full = [100], minusBest = [100];
  for (let i = 1; i < 600; i++) {
    const r = (rand() - 0.47) * 0.04;
    full.push(full[i - 1] * (1 + r));
    minusBest.push(minusBest[i - 1] * (1 + (r > 0.018 ? 0 : r)));
  }
  return {
    demo: true,
    range: { start: '1971-02-05', end: '2026-12-04' },
    series: { full, minusBest },
    headline: 'DEMO −XX%',
  };
}
