'use strict';

// French Barème Kilométrique & Abattement forfaitaire de 10 % adapter backed by calculator-kit.
// All statutory arithmetic runs in exact BigInt minor/scaled units inside CalculatorKit + CalculatorDescriptor.
// Zero duplicated rate tables: TAX_CONSTANTS and LAW_META derive directly from CalculatorDescriptor.
const _CK = (typeof require === 'function' && typeof module !== 'undefined')
  ? require('./calc-kit.js')
  : globalThis.CalculatorKit;
const _DESC = (typeof require === 'function' && typeof module !== 'undefined')
  ? require('./calc-descriptor.js')
  : globalThis.CalculatorDescriptor;

if (!_CK || !_DESC) {
  throw new Error('CalculatorKit or CalculatorDescriptor failed to load.');
}

const LAW_META = Object.freeze({
  region: _DESC.LAW_META.region,
  taxYear: _DESC.LAW_META.taxYear,
  effectiveFrom: _DESC.LAW_META.effectiveFrom,
  effectiveTo: _DESC.LAW_META.effectiveTo,
  reviewDue: _DESC.LAW_META.reviewDue,
  authority: _DESC.LAW_META.authority,
  officialUrl: _DESC.LAW_META.officialUrl,
  timeZone: _DESC.LAW_META.timeZone
});

function checkReviewDueStatus(now = new Date()) {
  if (!LAW_META.reviewDue) return { due: false, localDate: null };
  return _CK.checkLawReviewDue(LAW_META, now);
}

const _P = _DESC.params.fr2026;
function _buildScaleRow(cvKey) {
  const tiers = _P.baremeByCv[String(cvKey)].tiers;
  return Object.freeze({
    upTo5k: Number(tiers[0].rateNum) / 1000,
    midRate: Number(tiers[1].rateNum) / 1000,
    midFixed: Number(tiers[1].fixedMinor) / 1000,
    over20k: Number(tiers[2].rateNum) / 1000
  });
}

const TAX_CONSTANTS = Object.freeze({
  yearIncome: 2025,
  yearFiling: 2026,
  deductionRate: 0.10,
  deductionFloor: Number(_P.deductionFloorCents) / 100,
  deductionCeiling: Number(_P.deductionCeilingMilliEur) / 1000,
  evBonusRate: (Number(_P.evMultiplierPct) - 100) / 100,
  commuteCapKm: Number(_P.commuteCapX100) / 100,
  scales: Object.freeze({
    3: _buildScaleRow(3),
    4: _buildScaleRow(4),
    5: _buildScaleRow(5),
    6: _buildScaleRow(6),
    7: _buildScaleRow(7)
  })
});

const _ENGINE = _CK.createCalculatorEngine(_DESC);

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

function formatFrenchInput(value, digits = 0) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return '0';
  if (digits === 0) return String(Math.round(n));
  const fixed = n.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return fixed.replace('.', ',');
}

function evaluateDescriptor(rawInputs, options = {}) {
  return _ENGINE.evaluate(rawInputs, options);
}

function computeKilometricScale(cvValue, distanceKm, isElectric) {
  const cv = normalizeCv(cvValue);
  const d = clampNumber(distanceKm, 0, 300000);
  const kmInt = Math.round(d);
  const row = TAX_CONSTANTS.scales[cv];
  const res = _ENGINE.evaluate({
    salary: '0',
    cv: String(cv),
    isElectric: Boolean(isElectric),
    distanceMode: 'annual',
    oneWayKm: '0',
    workDays: '0',
    capAt40: true,
    annualKm: String(kmInt),
    otherExpenses: '0',
    tmiRate: '0'
  });
  const o = res.snapshot.outputs;
  const evMultiplier = Number(o.evMultiplierPct) / 100;
  const baseMilli = BigInt(o.baseMilliEur);
  const evPct = BigInt(o.evMultiplierPct);
  const baseExact = Number(baseMilli) / 1000;
  const totalExact = Number(baseMilli * evPct) / 100000;
  return {
    cv,
    distanceKm: kmInt,
    bracket: o.bracket,
    row,
    baseExact,
    evMultiplier,
    totalExact,
    deductionCents: Number(o.deductionCents),
    deductionRounded2: Number(o.deductionCents) / 100,
    deductionRounded: Number(o.deductionWholeEur)
  };
}

function computeTenPercentDeduction(salaryInput) {
  const salary = clampNumber(salaryInput, 0, 10000000);
  const res = _ENGINE.evaluate({
    salary: formatFrenchInput(salary, 2),
    cv: '5',
    isElectric: false,
    distanceMode: 'annual',
    oneWayKm: '0',
    workDays: '0',
    capAt40: true,
    annualKm: '0',
    otherExpenses: '0',
    tmiRate: '0'
  });
  const o = res.snapshot.outputs;
  return {
    salary,
    raw: Number(o.tenRawCents) / 100,
    finalExact: Number(o.tenDeductionCents) / 100,
    finalRounded: Number(o.tenDeductionWholeEur),
    status: o.tenStatus
  };
}

function calculateComparison(input = {}, options = {}) {
  const salary = clampNumber(input.salary ?? 35000, 0, 10000000);
  const cv = normalizeCv(input.cv ?? 5);
  const isElectric = Boolean(input.isElectric);
  const distanceMode = input.distanceMode === 'annual' ? 'annual' : 'trip';
  const oneWayRaw = clampNumber(input.oneWayKm ?? 25, 0, 500);
  const workDays = Math.round(clampNumber(input.workDays ?? 215, 0, 366));
  const capAt40 = input.capAt40 !== false;
  const annualInputKm = Math.round(clampNumber(input.annualKm ?? 10750, 0, 300000));
  const otherExpenses = clampNumber(input.otherExpenses ?? 0, 0, 100000);
  const tmiRate = [0, 11, 30, 41, 45].includes(Number(input.tmiRate)) ? Number(input.tmiRate) : 0;

  const evalOpts = options.evaluationDate ? { evaluationDate: options.evaluationDate } : {};
  const res = _ENGINE.evaluate({
    salary: formatFrenchInput(salary, 2),
    cv: String(cv),
    isElectric,
    distanceMode,
    oneWayKm: formatFrenchInput(oneWayRaw, 2),
    workDays: String(workDays),
    capAt40,
    annualKm: String(annualInputKm),
    otherExpenses: formatFrenchInput(otherExpenses, 2),
    tmiRate: String(tmiRate)
  }, evalOpts);

  if (!res.actionsAllowed || !res.snapshot) {
    throw new Error(`Calculation rejected by engine: ${res.reason} (${res.errorField})`);
  }

  const o = res.snapshot.outputs;
  const row = TAX_CONSTANTS.scales[cv];
  const evMultiplier = Number(o.evMultiplierPct) / 100;
  const kmScale5 = BigInt(o.baseMilliEur) * BigInt(o.evMultiplierPct);
  const kmTotalExact = Number(kmScale5) / 100000;
  const otherCents = BigInt(Math.round(otherExpenses * 100));
  const realTotalExact = Number(kmScale5 + otherCents * 1000n) / 100000;

  return {
    salary,
    cv,
    isElectric,
    distanceMode,
    oneWayRaw,
    effectiveOneWay: Number(o.effectiveOneWayX100) / 100,
    exceeded40: o.exceeded40,
    workDays,
    capAt40,
    countedKm: Number(o.countedKm),
    otherExpenses,
    tmiRate,
    kmCalc: {
      cv,
      distanceKm: Number(o.countedKm),
      bracket: o.bracket,
      row,
      baseExact: Number(o.baseMilliEur) / 1000,
      evMultiplier,
      totalExact: kmTotalExact,
      deductionCents: Number(o.deductionCents),
      deductionRounded2: Number(o.deductionCents) / 100
    },
    realTotalExact,
    realTotalCents: Number(o.realTotalCents),
    realTotalRounded: Number(o.realTotalWholeEur),
    tenCalc: {
      salary,
      raw: Number(o.tenRawCents) / 100,
      finalExact: Number(o.tenDeductionCents) / 100,
      finalRounded: Number(o.tenDeductionWholeEur),
      status: o.tenStatus
    },
    winner: o.winner,
    diff: Number(o.diffEur),
    absDiff: Number(o.absDiffEur),
    estimatedTaxDelta: Number(o.estimatedTaxDeltaEur),
    taxableBaseRealEur: Number(o.taxableBaseRealEur),
    taxableBaseTenEur: Number(o.taxableBaseTenEur),
    ruleSetId: res.ruleSetId,
    reviewNotice: res.reviewNotice
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    checkReviewDueStatus,
    TAX_CONSTANTS,
    normalizeCv,
    evaluateDescriptor,
    computeKilometricScale,
    computeTenPercentDeduction,
    calculateComparison
  };
}
