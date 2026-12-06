// Small, pure helpers. Everything is a function of time -> deterministic frames.

export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const lerp = (a, b, p) => a + (b - a) * p;

// 0 before a, 1 after b, linear in between.
export const progress = (t, a, b) => clamp((t - a) / (b - a));

export const easeOutCubic = (p) => 1 - Math.pow(1 - p, 3);
export const easeInOutCubic = (p) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

// Opacity for a part visible from a to b, fading in and out over `fade` seconds.
export const fadeWindow = (t, a, b, fade) =>
  Math.min(progress(t, a, a + fade), 1 - progress(t, b - fade, b));
