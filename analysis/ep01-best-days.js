// Episode 01 analysis — written by E.
// Describe each step in plain English first (in the comment), then code it.
// Run: node analysis/ep01-best-days.js

import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Enable optional diagnostic output with --debug.
// Run with: node analysis/ep01-best-days.js --debug
const DEBUG = process.argv.includes('--debug');

// Known data anomalies verified against historical market data.
// NASDAQCOM contains a stale observation on Good Friday 2019,
// when the Nasdaq stock market was closed.
// Source: https://fred.stlouisfed.org/data/NASDAQCOM

const knownExclusions = {
    'NASDAQCOM.csv': new Set(['2019-04-19'])
}

// 1. Load data/raw/NASDAQCOM.csv, drop holiday gaps (empty / "." values), parse dates.
// Plain English: Read the file as text, split it into rows,
// extract the data and closing prices, discard invalid
// observations and sort the remaining data chronologically.
async function loadCsv(filename) {
    const filePath = join(__dirname, '../data/raw', filename);

    const content = await readFile(filePath, 'utf8');

    const rows = content.trim().split(/\r?\n/).slice(1);

    // Retrieve known exclusions for this particular dataset.
    const excludedDates = 
        knownExclusions[filename] ?? new Set();

    const END_DATE = '2026-11-30'

    return rows
        .map(row => { 
            const [date, value] = row.split(',');

            return {
                date: date.trim(),
                close: value?.trim()
                    ? Number (value)
                    : NaN
            };
        })
        .filter(row =>
            Number.isFinite(row.close) &&
            row.close > 0 &&
            /^\d{4}-\d{2}-\d{2}$/.test(row.date)
        )
        .filter(row => 
            row.date <= END_DATE)
        .filter(row => {
            if (excludedDates.has(row.date)) {
                console.warn(
                    `[Data cleaning] ${filename}: ` +
                    `Excluded ${row.date} (close: ${row.close})`
                );
                return false;
            }
            return true;
        })
        .sort((a, b) => a.date.localeCompare(b.date));
}

const prices = await loadCsv('NASDAQCOM.csv');

if (prices.length < 2) {
    throw new Error('Insufficient NASDAQCOM data.');
}

console.log(prices.slice(0, 5));



// 2. Daily returns from consecutive closes.
//  Plain English: Starting with the second observation,
//  divide each closing price by the previous closing price
// and subtract one to obtain the daily return.

function calculateReturns(prices) {
    return prices.slice(1).map((current, index) => {
        const previous = prices[index];

        return {
            date: current.date,
            close: current.close,
            return: current.close / previous.close -1
        };
    });
}

const returns = calculateReturns(prices);

console.log(returns.slice(0, 5));


// 3. Rank the best and worst days.
//  Plain English: create two independent copies of the 
//  daily returns array. Sort one from the highest to the lowest
//  return and the other form the lowest to highest return.

function rankDays(returns) {
    const bestDays = [...returns]
    .sort((a, b) => b.return - a.return);

    const worstDays = [...returns]
        .sort((a,b) => a.return - b.return);

    return { bestDays, worstDays };

}

const { bestDays, worstDays } = rankDays(returns);

console.table(bestDays.slice(0, 10));
console.table(worstDays.slice(0, 10));

// 4. Compounded performance
//  Plain English: Compare the fully invested benchmark
// against scenarios excluding the best trading days,
// wors trading days and both extremes.

function compound(
    returns,
    excludedDates = new Set(),
    initialCapital = 10000
) {
    let capital = initialCapital;

    const series = [capital];

    for (const day of returns) {
        if (!excludedDates.has(day.date)) {
            capital *= 1 + day.return;
        }

        series.push(capital);
    }

    return series;
}

const full = compound(returns);

const minusBest10 = compound(
    returns,
    new Set(bestDays.slice(0, 10).map(day => day.date))
);

const minusBest20 = compound(
    returns,
    new Set(bestDays.slice(0, 20).map(day => day.date))
);

const minusBest30 = compound(
    returns,
    new Set(bestDays.slice(0, 30).map(day => day.date))
);

// Calculate performance where the worst 10, 20 or 30
// trading days are excluded.
// Plain English: select the dates with the largest
// negative returns and apply a zero return on those days.

const minusWorst10 = compound(
    returns,
    new Set(worstDays.slice(0, 10).map(day => day.date))
);

const minusWorst20 = compound(
    returns,
    new Set(worstDays.slice(0, 20).map(day => day.date))
);

const minusWorst30= compound(
    returns,
    new Set(worstDays.slice(0, 30).map(day => day.date))
);

// Plain English: combine the best and ten worst
// trading dates into one collection of excluded days

const minusBoth10 = compound(
    returns,
    new Set([
        ...bestDays.slice(0, 10).map(day => day.date),
        ...worstDays.slice(0, 10).map(day => day.date)
    ])
);

// Collect the terminal investment values for all scenarios.
const endValues = {
    full: full.at(-1),

    minusBest10: minusBest10.at(-1),
    minusBest20: minusBest20.at(-1),
    minusBest30: minusBest30.at(-1),

    minusWorst10: minusWorst10.at(-1),
    minusWorst20: minusWorst20.at(-1),
    minusWorst30: minusWorst30.at(-1),

    minusBoth10: minusBoth10.at(-1)
};

// PLain English: Validate the fully invested scenario
// by comparing it with the ratio of the first and
// last index closing prices.

const expectedEndValue = 
    full[0] * prices.at(-1).close / prices[0].close;

const relativeError = Math.abs(
    full.at(-1) / expectedEndValue - 1
);

if (!Number.isFinite(relativeError) ||
    relativeError > 1e-10) {
        throw new Error('Compounding validation failed.');
    }

console.log('Compounding validation passed.');

// Plain English: Independently verify the combined
// exclusion scenario using the individal scenarios.

const expectedBoth10 =
    endValues.minusBest10 * 
    endValues.minusWorst10 /
    endValues.full;

const combinedRelativeError = Math.abs(
    endValues.minusBoth10 / expectedBoth10 - 1
);

if (!Number.isFinite(combinedRelativeError) ||
    combinedRelativeError > 1e-10) {
        throw new Error(
            'Combined scenario validation failed'
        );
    }

console.log('Combined scenario validation passed.');

console.table(endValues);

// 5. Clustering twist: share of best days within ±N trading days of a worst day.
//  Plain English: assign each trading day its chronological 
//  position. For every top ranked best day, check whether
//  at least one of the wors days occurred within N trading 
//  days before or after it.

function calculateClustering(
    returns,
    bestDays,
    worstDays,
    window = 5,
    count = 30
) {
    const dateIndex = new Map (
        returns.map((day, index) => [day.date, index])
    );

    const selectedBest = bestDays.slice(0, count);
    const selectedWorst = worstDays.slice(0, count);

    const clusteredDays = selectedBest.filter(best => {
        return selectedWorst.some(worst => {
            const bestIndex = dateIndex.get(best.date);
            const worstIndex = dateIndex.get(worst.date);

            return Math.abs(bestIndex - worstIndex) <= window;
        });
    });

    // Calculate the baseline share of all trading days
    // that fall within the selected worst das windows.

    const coveredDays = returns.filter((day, index) => {

        return selectedWorst.some(worst => {

            const worstIndex = dateIndex.get(worst.date);

            return Math.abs(index - worstIndex) <= window;
        });
    });

    const baselineShare = returns.length
        ? coveredDays.length / returns.length
        : null;

    const observedShare = selectedBest.length
        ? clusteredDays.length / selectedBest.length
        : null;

    const concentrationRatio =
        baselineShare > 0 && observedShare !== null
            ? observedShare / baselineShare 
            : null;


    return {
        window,
        bestCount: selectedBest.length,
        worstCount: selectedWorst.length,
        clusteredCount: clusteredDays.length,
        share: observedShare,
        baselineCount: coveredDays.length,
        baselineShare,
        concentrationRatio,
        dates: clusteredDays.map(day => day.date)
    };
}

const clustering = calculateClustering(
    returns,
    bestDays,
    worstDays,
    5,
    30
);

console.log(clustering);

// Calculate clustering across multiple trading-day windows.
// Plain English: repeat the clustering analysis using
// different proximity windows to investigate how the
// relationship changes as the windos expands.

const clusteringByWindow = [1, 3, 5, 10, 20].map(
    window => calculateClustering(
        returns,
        bestDays,
        worstDays,
        window,
        30
    )
);

console.table(
    clusteringByWindow.map(result => ({
        window: result.window,
        bestCount: result.bestCount,
        worstCount: result.worstCount,
        clusteredCount: result.clusteredCount,
        share: `${(result.share * 100).toFixed(1)}%`,
        baselineCount: result.baselineCount,
        baselineShare: `${(result.baselineShare * 100).toFixed(2)}%`,
        concentrationRatio: result.concentrationRatio.toFixed(2)
    }))
);


// 6. Cross-check against NASDAQXCMP (total return).
//  Plain English: Determine the common observation period,
// validate the trading dates and independently repeat
// the investment performance and clustering analysis.

const totalReturnPrices = await loadCsv('NASDAQXCMP.csv');

// Validate the dataset immediately after loading it.

if (totalReturnPrices.length < 2) {
    throw new Error('Insufficient NASDAQXCMP data.');
}

// Determine the overlapping date range.

const commonStart = [
    //'2003-01-01',
    prices[0].date,
    totalReturnPrices[0].date
].sort().at(-1);

const commonEnd = [
    //'2026-11-30',
    prices.at(-1).date,
    totalReturnPrices.at(-1).date
].sort()[0];

// Create both subsets before attempting to compare them.

const priceSubset = prices.filter(day => 
    day.date >= commonStart &&
    day.date <= commonEnd
);

const totalReturnSubset = totalReturnPrices.filter(day => 
    day.date >= commonStart &&
    day.date <= commonEnd
);

// Date sets: needed by the validation, so they stay OUTSIDE the if.
const priceDates = new Set(priceSubset.map(day => day.date));
const totalReturnDates = new Set(totalReturnSubset.map(day => day.date));

if (DEBUG) {
    // Debug 1: dimensions
    console.log('\n--- Dataset dimensions ---');
    console.table([
        {
            dataset: 'NASDAQCOM',
            observations: priceSubset.length,
            start: priceSubset[0]?.date,
            end: priceSubset.at(-1)?.date
        },
        {
            dataset: 'NASDAQXCMP',
            observations: totalReturnSubset.length,
            start: totalReturnSubset[0]?.date,
            end: totalReturnSubset.at(-1)?.date
        }
    ]);

    // Debug 2: dates missing from either dataset (only used for printing, so INSIDE)
    const onlyInPriceIndex = [...priceDates].filter(
        date => !totalReturnDates.has(date)
    );

    const onlyInTotalReturnIndex = [...totalReturnDates].filter(
        date => !priceDates.has(date)
    );

    console.log('\n--- Date differences ---');
    console.log('Dates only in NASDAQCOM:', onlyInPriceIndex);
    console.log('Dates only in NASDAQXCMP:', onlyInTotalReturnIndex);


    // Debug 3: Identify duplicate dates.
    console.log('\n--- Duplicate observations ---');

    console.table([
        {
            dataset: 'NASDAQCOM',
            rows: priceSubset.length,
            uniqueDates: priceDates.size,
            duplicates: priceSubset.length - priceDates.size
        },
            {
            dataset: 'NASDAQXCMP',
            rows: totalReturnSubset.length,
            uniqueDates: totalReturnDates.size,
            duplicates: totalReturnSubset.length - totalReturnDates.size
        },
    ]);

    // Debug 4: Identify the first positional data mismatch.

    const firstMismatch = priceSubset.findIndex(
        (day, index) =>
            day.date !== totalReturnSubset[index]?.date
    );

    if (firstMismatch !== -1) {
        console.log('\n--- First date mismatch ---');

        console.log('Array index:', firstMismatch);

        console.log(
            'NASDAQCOM:',
            priceSubset[firstMismatch]
        );

        console.log(
            'NASDAQXCMP:',
            totalReturnSubset[firstMismatch]
        );
    }

}

// Validate the datasets only after all diagnostics
// have been printed.

if (
    priceSubset.length < 2 ||
    totalReturnSubset.length < 2 ||
    priceSubset.length !== totalReturnSubset.length ||
    priceSubset.length !== priceDates.size ||
    totalReturnSubset.length !== totalReturnDates.size ||
    !priceSubset.every(
        (day, index) => day.date === totalReturnSubset[index].date
    )
) {
    throw new Error(
        'Cross-check datasets have inconsistent trading dates.'
    );
}

console.log('Cross-check date validation passed.');

// Helper function.
// Plain English: Given a ranked collection of trading days,
// calculate the first investment value after excluding
// the first 10,20 and 30 days from that collection.

function calculateScenarios(returns, rankedDays, fullEnd) {

    return [10, 20, 30].map(count => {

        const excludedDates = new Set(
            rankedDays.slice(0, count).map(day => day.date)
        );

        const series = compound(returns, excludedDates);
        const scenarioEnd = series.at(-1);

        return {
            excludedCount: excludedDates.size,
            endValue: scenarioEnd,
            relativeChange: scenarioEnd / fullEnd - 1
        };
    });
}

// Plain English: Perform he complete analytical 
// workflow for an independently supplied price dataset.


function analyzePerformance(prices) {

    const returns = calculateReturns(prices);

    const { bestDays, worstDays } = rankDays(returns);

    const full = compound(returns);

    const fullEnd = full.at(-1);

    // Calculate scenarios excluding the best days.

    const bestScenarios = calculateScenarios(
        returns,
        bestDays,
        fullEnd
    );

    // Calculate scenarios excluding the worst days.

    const worstScenarios = calculateScenarios(
        returns,
        worstDays,
        fullEnd
    );


    // Calculate the combined exclusion scenario.

    const bothDates = new Set([
        ...bestDays.slice(0 ,10).map(day => day.date),
        ...worstDays.slice(0, 10).map(day => day.date)
    ]);

    const bothSeries = compound(returns, bothDates);

    const bothEnd = bothSeries.at(-1);

    // Return the complete analytical result.

    return {
        range: {
            start: prices[0].date,
            end: prices.at(-1).date
        },

    tradingDays: returns.length,

    fullEndValue: fullEnd,

    // Preserve the original cross-check interface.

    scenarios: bestScenarios.map(scenario => ({
            excludedCount: scenario.excludedCount,
            endValue: scenario.endValue,
            reduction: -scenario.relativeChange
        })),

    bestScenarios,

    worstScenarios,

    bothScenario: {
            excludedCount: bothDates.size,
            endValue: bothEnd,
            relativeChange: bothEnd / fullEnd - 1
    },

    clustering: calculateClustering(
        returns,
        bestDays,
        worstDays
        )
    };
}


const crossCheck = {
    priceIndex: analyzePerformance(priceSubset),
    totalReturnIndex: analyzePerformance(totalReturnSubset)
};


// 7. Write data/processed/ep01.json.
//    The scene currently expects this shape (we can change it together):
//    {
//      range:    { start: 'YYYY-MM-DD', end: 'YYYY-MM-DD' },
//      series:   { full: [number, ...], minusBest: [number, ...] },  // same length
//      headline: '−XX%',
//      ...anything else you compute (end values, clustering share, cross-check)
//    }
// Plain English: collect all calculated investment curves, 
// final values, ranked days and clustering statistics.
// Calculate the headline and serialize everything to JSON.


const reduction = 
    1 - endValues.minusBest10 / endValues.full;

const MINUS = '\u2212';
const headline = `${MINUS}${(reduction * 100).toFixed(1)}%`;

const improvement = 
    endValues.minusWorst10 / endValues.full -1;

const headlineWorst = 
    `+${(improvement * 100).toFixed(1)}%`;

const startDate = new Date(prices[0].date);
const endDate = new Date(prices.at(-1).date);

const years = 
    (endDate - startDate) /
    (1000 * 60 * 60 * 24 * 365.2425);

function calculateCAGR(
    initialCapital,
    endValue,
    years
) {
    if (
        !Number.isFinite(initialCapital) ||
        !Number.isFinite(endValue) ||
        !Number.isFinite(years) ||
        initialCapital <= 0 ||
        endValue < 0 ||
        years <= 0
    ) {
        throw new Error('Invalid inputs for CAGR calculation.');
    }

    return Math.pow(
        endValue / initialCapital,
        1 / years
    ) - 1;
}

const annualizedReturns = Object.fromEntries(
    Object.entries(endValues).map(([name, value]) => [
        name,
        calculateCAGR(full[0], value, years)
    ])
);

// Plain English: Verify that both cross-check analyses
// have returned complete investment scenario results.

for (const [name, result] of Object.entries(crossCheck)) {

    if (
        !result ||
        !Number.isFinite(result.fullEndValue) ||
        !Array.isArray(result.bestScenarios) ||
        result.bestScenarios.length !== 3 ||
        !Array.isArray(result.worstScenarios) ||
        result.worstScenarios.length !== 3 ||
        !Number.isFinite(result.bothScenario?.endValue)
    ) {
        throw new Error(
            `Incomplete cross-check results. ${name}`
        );
    }
}

console.log(`Cross-check output validation passed.`);

// Verify that every annualized return is a valid number,

if (!Object.values(annualizedReturns).every(Number.isFinite)) {
    throw new Error(`Invalid annualized return detected.`);
}

console.log('Annualized return validation passed.');


const output = {
    range: {
        start: prices[0].date,
        end: prices.at(-1).date
    },

    initialCapital: full[0],

    tradingDays: returns.length,

    dates: prices.map(day => day.date),

    series: {
        full,

        // Best-day exclusion scenarios
        minusBest: minusBest10,
        minusBest10,
        minusBest20,
        minusBest30,

        // Worst-day exclusion scenarios
        minusWorst: minusWorst10,
        minusWorst10,
        minusWorst20,
        minusWorst30,

        minusBoth10
    },

    headline,

    headlineWorst,

    headlineExcludedDays: 10,

    endValues,

    reduction: {
        minusBest10: 1 - endValues.minusBest10 / endValues.full,
        minusBest20: 1 - endValues.minusBest20 / endValues.full,
        minusBest30: 1 - endValues.minusBest30 / endValues.full
    },

    improvement: {
        minusWorst10: endValues.minusWorst10 / endValues.full - 1,
        minusWorst20: endValues.minusWorst20 / endValues.full - 1,
        minusWorst30: endValues.minusWorst30 / endValues.full - 1
    },

    bestDays: bestDays.slice(0, 30),

    worstDays: worstDays.slice(0, 30),

    clustering,

    clusteringByWindow,

    crossCheck,

    years,

    annualizedReturns
};

for (const [name, series] of Object.entries(output.series)) {
    if (series.length !== output.dates.length) {
        throw new Error(`Invalid series length: ${name}`);
    }

    if (!series.every(Number.isFinite)) {
        throw new Error(`Invalid numeric value: ${name}`);
    }
}

const outputPath = join(
    __dirname,
    '..',
    'data',
    'processed',
    'ep01.json'
);

await writeFile(
    outputPath,
    JSON.stringify(output, null, 2),
    'utf-8'
);

console.log(`Analysis written to: ${outputPath}`);
console.log(`Missing best 10 days: ${headline}`);
console.log(`Missing worst 10 days: ${headlineWorst}`);
console.table(endValues);
console.table(
    Object.fromEntries(
        Object.entries(annualizedReturns).map(
            ([name, value]) => [
                name,
                `${(value * 100).toFixed(2)}%`
            ]
        )
    )
);