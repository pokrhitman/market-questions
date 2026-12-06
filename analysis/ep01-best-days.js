// Episode 01 analysis — written by E.
// Describe each step in plain English first (in the comment), then code it.
// Run: node analysis/ep01-best-days.js

import { readFile, writeFile } from 'node:fs/promises';

// 1. Load data/raw/NASDAQCOM.csv, drop holiday gaps (empty / "." values), parse dates.
//    Plain English: ...

// 2. Daily returns from consecutive closes.
//    Plain English: ...

// 3. Rank the best and worst days.
//    Plain English: ...

// 4. Compounded performance: fully invested vs. minus best 10 / 20 / 30 days.
//    Plain English: ...

// 5. Clustering twist: share of best days within ±N trading days of a worst day.
//    Plain English: ...

// 6. Cross-check against NASDAQXCMP (total return) for 2003–2026.
//    Plain English: ...

// 7. Write data/processed/ep01.json.
//    The scene currently expects this shape (we can change it together):
//    {
//      range:    { start: 'YYYY-MM-DD', end: 'YYYY-MM-DD' },
//      series:   { full: [number, ...], minusBest: [number, ...] },  // same length
//      headline: '−XX%',
//      ...anything else you compute (end values, clustering share, cross-check)
//    }
