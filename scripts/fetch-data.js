// Downloads the FRED series used by the episodes into data/raw/.
// These files are NOT committed (see .gitignore): the Nasdaq series are
// copyrighted. Check each series' notes on FRED before publishing anything.
// Usage: npm run fetch-data
import { writeFile, mkdir } from 'node:fs/promises';

const SERIES = ['NASDAQCOM', 'NASDAQXCMP'];
await mkdir('data/raw', { recursive: true });

for (const id of SERIES) {
  const url = `https://fred.stlouisfed.org/graph/fredgraph.csv?id=${id}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status}`);
  const text = await res.text();
  await writeFile(`data/raw/${id}.csv`, text);
  console.log(`${id}: ${text.trim().split('\n').length - 1} rows -> data/raw/${id}.csv`);
}
