// Turns an episode definition into drawFrame(ctx, t).
// The six-part order and timing come from style.js; the episode only supplies content.
import { timing, FADE } from './style.js';
import { progress, fadeWindow, easeInOutCubic } from './easing.js';
import * as C from './components.js';

export function makeDrawFrame(ep, data) {
  const T = timing;

  return function drawFrame(ctx, t) {
    C.background(ctx);

    // 1. Question card
    const qAlpha = 1 - progress(t, T.question[1] - FADE, T.question[1]);
    if (qAlpha > 0) C.questionCard(ctx, ep.question, qAlpha, ep.number);

    // 2. Guess prompt
    const gAlpha = fadeWindow(t, T.guess[0], T.guess[1], FADE);
    if (gAlpha > 0) C.guessPrompt(ctx, ep.guess ?? 'Take a guess before the reveal.', gAlpha);

    // 3–5. Build, reveal, twist share one chart drawn by the episode
    const chartAlpha = fadeWindow(t, T.build[0], T.twist[1], FADE);
    if (chartAlpha > 0) {
      const s = {
        build:  easeInOutCubic(progress(t, T.build[0], T.build[1])),
        reveal: easeInOutCubic(progress(t, T.reveal[0], T.reveal[0] + 1.2)),
        twist:  easeInOutCubic(progress(t, T.twist[0], T.twist[0] + 1.2)),
        alpha: chartAlpha,
        t,
      };
      ctx.globalAlpha = chartAlpha;
      ep.drawChart(ctx, s, data);
      ctx.globalAlpha = 1;

      // Captions: the latest one whose start time has passed
      const current = [...(ep.captions ?? [])].reverse().find((c) => t >= c.at);
      if (current) {
        const next = ep.captions.find((c) => c.at > current.at);
        const end = next ? next.at : T.twist[1];
        C.caption(ctx, current.text, fadeWindow(t, current.at, end, 0.3) * chartAlpha);
      }
    }

    // 6. End card
    const eAlpha = progress(t, T.end[0], T.end[0] + FADE);
    if (eAlpha > 0) C.endCard(ctx, ep.end, eAlpha);
  };
}
