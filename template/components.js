// Reusable drawing pieces of the signature style.
import { W, H, colors, font, layout, SERIES_NAME, SIGNATURE } from './style.js';

export function background(ctx) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, W, H);
}

// Splits text into lines that fit maxWidth (canvas has no auto-wrap).
// '\n' forces a line break; each paragraph is still auto-wrapped.
export function wrapLines(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of text.split('\n')){
    let line = '';
    for (const word of paragraph.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  lines.push(line);
  }
  return lines;
}

function textBlock(ctx, text, { x, y, size, weight = 400, color, lineHeight = 1.2, maxWidth, align = 'left' }) {
  ctx.font = font(size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  const lines = wrapLines(ctx, text, maxWidth);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * lineHeight));
  return lines.length * size * lineHeight;   // height used
}

// Series header, identical on the question card and the end card:
//   MARKET QUESTIONS          (accent, bold)
//   by Ernesto · Episode 1    (muted)
export function seriesHeader(ctx, episode) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = font(46, 700);
  ctx.fillStyle = colors.accent;
  ctx.fillText(SERIES_NAME.toUpperCase(), layout.margin, 140);
  ctx.font = font(34, 500);
  ctx.fillStyle = colors.muted;
  ctx.fillText(`${SIGNATURE} \u00B7 Episode ${episode}`, layout.margin, 200);
}

// Part 1: the question. Also the thumbnail, so it must read at a glance.
export function questionCard(ctx, text, alpha, episode) {
  ctx.globalAlpha = alpha;
  seriesHeader(ctx, episode);
  textBlock(ctx, text, {
    x: layout.margin, y: 420, size: 92, weight: 700,
    color: colors.fg, lineHeight: 1.12, maxWidth: W - 2 * layout.margin,
  });
  ctx.globalAlpha = 1;
}

// Part 2: the guess prompt.
export function guessPrompt(ctx, text, alpha) {
  ctx.globalAlpha = alpha;
  textBlock(ctx, text, {
    x: W / 2, y: H / 2 - 60, size: 64, weight: 600,
    color: colors.fg, maxWidth: W - 2 * layout.margin, align: 'center',
  });
  ctx.globalAlpha = 1;
}

// Caption line, always in the same place.
export function caption(ctx, text, alpha, color = colors.fg) {
  if (!text || alpha <= 0) return;
  ctx.globalAlpha = alpha;
  textBlock(ctx, text, {
    x: layout.margin, y: layout.captionY, size: 40, weight: 500,
    color, maxWidth: W - 2 * layout.margin,
  });
  ctx.globalAlpha = 1;
}

// Big number in the accent colour (part 4).
export function bigNumber(ctx, text, { x, y, alpha = 1, size = 140, align = 'left' }) {
  ctx.globalAlpha = alpha;
  ctx.font = font(size, 700);
  ctx.fillStyle = colors.accent;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.globalAlpha = 1;
}

// Maps data values to pixels for the shared chart area.
export function makeScale({ xMin, xMax, yMin, yMax, log = false, area = layout.chart }) {
  const fy = log ? Math.log : (v) => v;
  return {
    x: (v) => area.x + ((v - xMin) / (xMax - xMin)) * area.w,
    y: (v) => area.y + area.h - ((fy(v) - fy(yMin)) / (fy(yMax) - fy(yMin))) * area.h,
    area,
  };
}

// Draws a line up to fraction `p` (0..1) of its points: the "chart draws itself" effect.
export function line(ctx, values, scale, { p = 1, color = colors.muted, width = 4 } = {}) {
  const n = values.length;
  const last = Math.max(1, Math.floor(p * (n - 1)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i <= last; i++) {
    const X = scale.x(i), Y = scale.y(values[i]);
    i === 0 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y);
  }
  ctx.stroke();
  return { x: scale.x(last), y: scale.y(values[last]) };  // pen position
}

// Minimal axis: baseline plus a few muted labels.
export function axis(ctx, scale, { xLabels = [], yLabels = [], alpha = 1 } = {}) {
  const { area } = scale;
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = colors.muted;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(area.x, area.y + area.h);
  ctx.lineTo(area.x + area.w, area.y + area.h);
  ctx.stroke();
  ctx.font = font(32, 500);
  ctx.fillStyle = colors.fg;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  xLabels.forEach(({ at, text }) => ctx.fillText(text, scale.x(at), area.y + area.h + 14));
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  yLabels.forEach(({ at, text }) => ctx.fillText(text, area.x - 14, scale.y(at)));
  ctx.globalAlpha = 1;
}

// Part 6: identical end card in every episode.
export function endCard(ctx, { episode, source, question, cta }, alpha) {
  ctx.globalAlpha = alpha;
  const m = layout.margin;
  seriesHeader(ctx, episode);
  const used = textBlock(ctx, question, {
    x: m, y: 400, size: 72, weight: 700, color: colors.fg,
    lineHeight: 1.15, maxWidth: W - 2 * m,
  });
  // Call to action: its own line, with breathing room below the question.
  if (cta) {
    textBlock(ctx, cta, {
      x: m, y: 400 + used + 60, size: 52, weight: 500, color: colors.muted,
      lineHeight: 1.2, maxWidth: W - 2 * m,
    });
  }

  // Source block, anchored to the bottom: count the wrapped lines first,
  // then place the block so its last line ends one margin above the bottom.
  // Longer citations grow upward instead of running off the frame.
  const srcSize = 30, srcLH = 1.35;
  ctx.font = font(srcSize, 400);    //set before measuring
  const srcLines = wrapLines(ctx, source, W - 2 * m).length;
  const srcTop = H - m - srcLines * srcSize * srcLH;


  ctx.fillStyle = colors.accent;
  ctx.fillRect(m, srcTop - 30, 80, 6);  //accent rule sits just above the block
  textBlock(ctx, source, {
    x: m, y: srcTop, size: srcSize, color: colors.soft ?? colors.muted, 
    lineHeight: srcLH, maxWidth: W - 2 * m,
  });
  ctx.globalAlpha = 1;
}
