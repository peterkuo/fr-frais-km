'use strict';

// Official French Barème Kilométrique (voitures — arrêté du 27 mars 2023, inchangé pour revenus 2024/2025)
// et abattement forfaitaire de 10 % (revenus 2025, déclaration 2026 : plancher 509 €, plafond 14 555 €).
const TAX_CONSTANTS = Object.freeze({
  yearIncome: 2025,
  yearFiling: 2026,
  deductionRate: 0.10,
  deductionFloor: 509,
  deductionCeiling: 14555,
  evBonusRate: 0.20,
  commuteCapKm: 40,
  scales: Object.freeze({
    3: Object.freeze({ upTo5k: 0.529, midRate: 0.316, midFixed: 1065, over20k: 0.370 }),
    4: Object.freeze({ upTo5k: 0.606, midRate: 0.340, midFixed: 1330, over20k: 0.407 }),
    5: Object.freeze({ upTo5k: 0.636, midRate: 0.357, midFixed: 1395, over20k: 0.427 }),
    6: Object.freeze({ upTo5k: 0.665, midRate: 0.374, midFixed: 1457, over20k: 0.447 }),
    7: Object.freeze({ upTo5k: 0.697, midRate: 0.394, midFixed: 1515, over20k: 0.470 })
  })
});

function clampNumber(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function normalizeCv(cv) {
  const n = Math.round(Number(cv));
  if (n <= 3) return 3;
  if (n >= 7) return 7;
  return n;
}

function computeKilometricScale(cvValue, distanceKm, isElectric) {
  const cv = normalizeCv(cvValue);
  const d = Math.max(0, Number(distanceKm) || 0);
  const row = TAX_CONSTANTS.scales[cv];

  let bracket = 'upTo5k';
  let baseAmount = 0;
  if (d <= 0) {
    baseAmount = 0;
  } else if (d <= 5000) {
    bracket = 'upTo5k';
    baseAmount = d * row.upTo5k;
  } else if (d <= 20000) {
    bracket = 'mid';
    baseAmount = d * row.midRate + row.midFixed;
  } else {
    bracket = 'over20k';
    baseAmount = d * row.over20k;
  }

  const evMultiplier = isElectric ? 1 + TAX_CONSTANTS.evBonusRate : 1;
  const totalExact = baseAmount * evMultiplier;

  return {
    cv,
    distanceKm: d,
    bracket,
    row,
    baseExact: baseAmount,
    evMultiplier,
    totalExact
  };
}

function computeTenPercentDeduction(salaryInput) {
  const salary = Math.max(0, Number(salaryInput) || 0);
  if (salary <= 0) {
    return { salary: 0, raw: 0, finalExact: 0, finalRounded: 0, status: 'zero' };
  }
  const raw = salary * TAX_CONSTANTS.deductionRate;
  let status = 'standard';
  let finalExact = raw;
  if (salary < TAX_CONSTANTS.deductionFloor) {
    status = 'salaryCap';
    finalExact = salary;
  } else if (raw < TAX_CONSTANTS.deductionFloor) {
    status = 'floor';
    finalExact = TAX_CONSTANTS.deductionFloor;
  } else if (raw > TAX_CONSTANTS.deductionCeiling) {
    status = 'ceiling';
    finalExact = TAX_CONSTANTS.deductionCeiling;
  }
  return {
    salary,
    raw,
    finalExact,
    finalRounded: Math.round(finalExact),
    status
  };
}

function calculateComparison(input = {}) {
  const salary = clampNumber(input.salary ?? 35000, 0, 10000000);
  const cv = normalizeCv(input.cv ?? 5);
  const isElectric = Boolean(input.isElectric);
  const distanceMode = input.distanceMode === 'annual' ? 'annual' : 'trip';
  const oneWayRaw = clampNumber(input.oneWayKm ?? 25, 0, 500);
  const workDays = clampNumber(input.workDays ?? 215, 0, 366);
  const capAt40 = input.capAt40 !== false;
  const annualInputKm = clampNumber(input.annualKm ?? 10750, 0, 300000);
  const otherExpenses = clampNumber(input.otherExpenses ?? 0, 0, 100000);
  const tmiRate = [0, 11, 30, 41, 45].includes(Number(input.tmiRate)) ? Number(input.tmiRate) : 0;

  const effectiveOneWay = capAt40 ? Math.min(oneWayRaw, TAX_CONSTANTS.commuteCapKm) : oneWayRaw;
  const exceeded40 = distanceMode === 'trip' && oneWayRaw > TAX_CONSTANTS.commuteCapKm;
  const countedKm = distanceMode === 'trip'
    ? Math.round(effectiveOneWay * 2 * workDays)
    : Math.round(annualInputKm);

  const kmCalc = computeKilometricScale(cv, countedKm, isElectric);
  const realTotalExact = kmCalc.totalExact + otherExpenses;
  const realTotalRounded = Math.round(realTotalExact);
  const tenCalc = computeTenPercentDeduction(salary);

  const diff = realTotalRounded - tenCalc.finalRounded;
  const winner = diff > 0 ? 'real' : diff < 0 ? 'ten' : 'tie';
  const absDiff = Math.abs(diff);
  const estimatedTaxDelta = tmiRate > 0 ? Math.round((absDiff * tmiRate) / 100) : 0;

  return {
    salary,
    cv,
    isElectric,
    distanceMode,
    oneWayRaw,
    effectiveOneWay,
    exceeded40,
    workDays,
    capAt40,
    countedKm,
    otherExpenses,
    tmiRate,
    kmCalc,
    realTotalExact,
    realTotalRounded,
    tenCalc,
    winner,
    diff,
    absDiff,
    estimatedTaxDelta
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    TAX_CONSTANTS,
    normalizeCv,
    computeKilometricScale,
    computeTenPercentDeduction,
    calculateComparison
  };
}
