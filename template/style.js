// Signature style: the ONLY place where colours, type, layout and timing live.
// Every episode uses these values unchanged.

export const W = 1080;          // 4:5 portrait
export const H = 1350;
export const FPS = 30;

// --- Still open (blueprint §6): series name and light vs dark look ---
export const SERIES_NAME = 'Market Questions';
export const SIGNATURE = 'by Ernesto';   // personal signature, shown on question card and end card
export const THEME = 'navy';    // 'navy' | 'slate' | 'dark' | 'light'

const themes = {
  // Deep navy: stands out as a dark block in LinkedIn's light feed AND differs from
  // its neutral-grey dark mode. Far enough from LinkedIn's own brand blue (#0A66C2).
  navy:  { bg: '#0E1A2B', fg: '#EEF2F6', muted: '#8B9BB0', faint: '#22324A', soft:  '#C3CDD9' },
  // Blue-tinted charcoal: calmer, more neutral alternative.
  slate: { bg: '#1C2229', fg: '#ECEEF0', muted: '#8D96A0', faint: '#2F3741', soft:  '#C3CDD9' },
  dark:  { bg: '#111214', fg: '#EDEDED', muted: '#8A8D93', faint: '#2A2C30', soft:  '#C3CDD9' },
  light: { bg: '#F6F6F4', fg: '#16171A', muted: '#6B6E74', faint: '#DADAD6', soft:  '#C3CDD9' },
};

// Accent: warm orange, complementary to blue; avoids red/green gain/loss connotations.
export const colors = { ...themes[THEME], accent: '#FF8A3D' };

// One typeface. Drop the font file into template/fonts/ (see README).
// Canvas can't switch on tabular figures via CSS, so prefer a font whose
// default figures are tabular, or check the numbers line up in preview.
export const FONT_FAMILY = 'SeriesFont, system-ui, sans-serif';
export const font = (size, weight = 400) => `${weight} ${size}px ${FONT_FAMILY}`;

export const layout = {
  margin: 80,
  captionY: 1190,                              // captions always here
  chart: { x: 110, y: 330, w: 890, h: 720 },   // shared chart area
};

// Fixed six-part sequence, in seconds (blueprint §6). Total 34.5 s since ep01 review.
export const timing = {
  question: [0, 3.5],
  guess:    [3.5, 6.5],      // 3.5 s: room for suspense
  build:    [6.5, 19.5],
  reveal:   [19.5, 25.5],
  twist:    [25.5, 32],    // 6.5 s: the twist needs two caption lines
  end:      [32, 34.5],    // 2.5 s (0.4 s of it is the fade-in); LinkedIn loops, viewers can pause
};
export const DURATION = timing.end[1];
export const FADE = 0.4;   // seconds for fade in/out between parts
