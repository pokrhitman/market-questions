// Signature style: the ONLY place where colours, type, layout and timing live.
// Every episode uses these values unchanged.

export const W = 1080;          // 4:5 portrait
export const H = 1350;
export const FPS = 30;

// --- Still open (blueprint §6): series name and light vs dark look ---
export const SERIES_NAME = 'Market Questions';
export const THEME = 'navy';    // 'navy' | 'slate' | 'dark' | 'light'

const themes = {
  // Deep navy: stands out as a dark block in LinkedIn's light feed AND differs from
  // its neutral-grey dark mode. Far enough from LinkedIn's own brand blue (#0A66C2).
  navy:  { bg: '#0E1A2B', fg: '#EEF2F6', muted: '#8B9BB0', faint: '#22324A' },
  // Blue-tinted charcoal: calmer, more neutral alternative.
  slate: { bg: '#1C2229', fg: '#ECEEF0', muted: '#8D96A0', faint: '#2F3741' },
  dark:  { bg: '#111214', fg: '#EDEDED', muted: '#8A8D93', faint: '#2A2C30' },
  light: { bg: '#F6F6F4', fg: '#16171A', muted: '#6B6E74', faint: '#DADAD6' },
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

// Fixed six-part sequence, in seconds (blueprint §6).
export const timing = {
  question: [0, 3],
  guess:    [3, 5],
  build:    [5, 20],
  reveal:   [20, 26],
  twist:    [26, 31],
  end:      [31, 35],
};
export const DURATION = timing.end[1];
export const FADE = 0.4;   // seconds for fade in/out between parts
