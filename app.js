'use strict';

const el = id => document.getElementById(id);
const LANG_KEY = 'fr-frais-km.language';
const STATE_KEY = 'fr-frais-km.state.v1';
const STATE_V2_KEY = 'fr-frais-km.state.v2';

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  salary: 35000,
  cv: 5,
  isElectric: false,
  distanceMode: 'trip',
  oneWayKm: 25,
  workDays: 215,
  capAt40: true,
  annualKm: 10750,
  otherExpenses: 0,
  tmiRate: 0
});

const NUMERIC_RULES = Object.freeze({
  salary: { min: 0, max: 10000000, integer: false, maxDecimals: 2, mode: null },
  oneWayKm: { min: 0, max: 500, integer: false, maxDecimals: 2, mode: 'trip' },
  workDays: { min: 0, max: 366, integer: true, maxDecimals: 0, mode: 'trip' },
  annualKm: { min: 0, max: 300000, integer: true, maxDecimals: 0, mode: 'annual' },
  otherExpenses: { min: 0, max: 100000, integer: false, maxDecimals: 2, mode: null }
});

const CV_BUTTON_IDS = ['cv3', 'cv4', 'cv5', 'cv6', 'cv7'];
const dialog = document.querySelector('dialog');
const language = el('language');
const toast = el('toast');
const toastText = el('toastText');
const undoResetBtn = el('undoReset');

let toastTimer = 0;
let pendingUndoState = null;
const invalidDrafts = new Map();

function normalizeStateV1(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ...DEFAULT_STATE };
  return {
    schemaVersion: 1,
    salary: Number.isFinite(Number(parsed.salary)) ? Math.min(10000000, Math.max(0, Number(parsed.salary))) : DEFAULT_STATE.salary,
    cv: [3, 4, 5, 6, 7].includes(Number(parsed.cv)) ? Number(parsed.cv) : DEFAULT_STATE.cv,
    isElectric: Boolean(parsed.isElectric),
    distanceMode: parsed.distanceMode === 'annual' ? 'annual' : 'trip',
    oneWayKm: Number.isFinite(Number(parsed.oneWayKm)) ? Math.min(500, Math.max(0, Number(parsed.oneWayKm))) : DEFAULT_STATE.oneWayKm,
    workDays: Number.isFinite(Number(parsed.workDays)) ? Math.min(366, Math.max(0, Math.round(Number(parsed.workDays)))) : DEFAULT_STATE.workDays,
    capAt40: parsed.capAt40 !== false,
    annualKm: Number.isFinite(Number(parsed.annualKm)) ? Math.min(300000, Math.max(0, Math.round(Number(parsed.annualKm)))) : DEFAULT_STATE.annualKm,
    otherExpenses: Number.isFinite(Number(parsed.otherExpenses)) ? Math.min(100000, Math.max(0, Number(parsed.otherExpenses))) : DEFAULT_STATE.otherExpenses,
    tmiRate: [0, 11, 30, 41, 45].includes(Number(parsed.tmiRate)) ? Number(parsed.tmiRate) : DEFAULT_STATE.tmiRate
  };
}

function v1ToV2(v1) {
  const s = normalizeStateV1(v1);
  return {
    schemaVersion: 2,
    salary: s.salary,
    cv: s.cv,
    isElectric: s.isElectric,
    distanceMode: s.distanceMode,
    oneWayKm: s.oneWayKm,
    workDays: s.workDays,
    capAt40: s.capAt40,
    annualKm: s.annualKm,
    otherExpenses: s.otherExpenses,
    tmiRate: s.tmiRate
  };
}

function v2ToV1(v2) {
  return {
    lossless: true,
    v1State: normalizeStateV1(v2)
  };
}

function isValidV2(obj) {
  return Boolean(
    obj &&
    typeof obj === 'object' &&
    !Array.isArray(obj) &&
    obj.schemaVersion === 2 &&
    Number.isFinite(Number(obj.salary)) && Number(obj.salary) >= 0 && Number(obj.salary) <= 10000000 &&
    [3, 4, 5, 6, 7].includes(Number(obj.cv)) &&
    typeof obj.isElectric === 'boolean' &&
    (obj.distanceMode === 'trip' || obj.distanceMode === 'annual') &&
    Number.isFinite(Number(obj.oneWayKm)) && Number(obj.oneWayKm) >= 0 && Number(obj.oneWayKm) <= 500 &&
    Number.isFinite(Number(obj.workDays)) && Number(obj.workDays) >= 0 && Number(obj.workDays) <= 366 &&
    typeof obj.capAt40 === 'boolean' &&
    Number.isFinite(Number(obj.annualKm)) && Number(obj.annualKm) >= 0 && Number(obj.annualKm) <= 300000 &&
    Number.isFinite(Number(obj.otherExpenses)) && Number(obj.otherExpenses) >= 0 && Number(obj.otherExpenses) <= 100000 &&
    [0, 11, 30, 41, 45].includes(Number(obj.tmiRate))
  );
}

const CK = globalThis.CalculatorKit;
const stateStorage = CK.createRevisionSafeStorage({
  appId: 'fr-frais-km',
  legacyKey: STATE_KEY,
  v2Key: STATE_V2_KEY,
  targetSchemaVersion: 2,
  defaultState: v1ToV2(DEFAULT_STATE),
  validateV2: isValidV2,
  transformV1ToV2: v1ToV2,
  projectV2ToV1: v2ToV1
});

function readState() {
  try {
    const loaded = stateStorage.load();
    return normalizeStateV1(loaded.state);
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState(nextState) {
  try {
    const res = stateStorage.save(v1ToV2(nextState));
    if (res && !res.saved && res.conflict && res.reason === 'external-tab-conflict') {
      showToast(currentLang() === 'fr'
        ? 'Autre onglet détecté — rechargez pour synchroniser'
        : 'Updated in another tab — reload to sync');
    }
  } catch {}
}

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  const hasUndo = typeof options.onUndo === 'function';
  if (undoResetBtn) {
    undoResetBtn.hidden = !hasUndo;
    undoResetBtn.onclick = hasUndo ? () => {
      options.onUndo();
      hideToast();
    } : null;
  }
  toast.classList.toggle('with-action', hasUndo);
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, options.durationMs ?? (hasUndo ? 4500 : 1800));
}

function hideToast() {
  clearTimeout(toastTimer);
  if (!toast) return;
  toast.classList.remove('show', 'with-action');
  if (undoResetBtn) undoResetBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function setupGlobalErrorEscape() {
  const banner = el('errorBanner');
  const msg = el('errorMessage');
  const recover = el('errorRecover');
  if (!banner || !msg || !recover) return;
  const showFallback = () => {
    const lang = document.documentElement.lang === 'fr' ? 'fr' : 'en';
    msg.textContent = lang === 'fr'
      ? 'Une erreur inattendue est survenue.'
      : 'An unexpected error occurred.';
    recover.textContent = messages[lang].resetBtn;
    banner.hidden = false;
  };
  recover.onclick = () => {
    try {
      localStorage.removeItem(STATE_KEY);
      localStorage.removeItem(STATE_V2_KEY);
      localStorage.removeItem(STATE_V2_KEY + '.lock');
      localStorage.removeItem(STATE_V2_KEY + '.mirror');
    } catch {}
    invalidDrafts.clear();
    state = { ...DEFAULT_STATE };
    stateStorage.load();
    syncInputValuesFromState();
    translate();
    banner.hidden = true;
  };
  window.addEventListener('error', showFallback);
  window.addEventListener('unhandledrejection', showFallback);
}
setupGlobalErrorEscape();

let state = readState();
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}

el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEuro(amount, lang) {
  return new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    maximumFractionDigits: 0
  }).format(Math.round(amount)) + ' €';
}

function formatNumber(n, lang, maxDecimals = 0) {
  return new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    maximumFractionDigits: maxDecimals
  }).format(n);
}

function renderBoldText(targetEl, rawText) {
  if (!targetEl) return;
  const text = String(rawText ?? '');
  targetEl.replaceChildren();
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  for (let i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    if (i % 2 === 1) {
      const strong = document.createElement('strong');
      strong.textContent = parts[i];
      targetEl.append(strong);
    } else {
      targetEl.append(document.createTextNode(parts[i]));
    }
  }
}

function buildFormulaText(result, lang) {
  const { kmCalc, otherExpenses, realTotalExact, realTotalRounded } = result;
  const dStr = formatNumber(kmCalc.distanceKm, lang);
  const cvStr = kmCalc.cv <= 3 ? '≤ 3 CV' : kmCalc.cv >= 7 ? '≥ 7 CV' : kmCalc.cv + ' CV';
  let expr = '';
  if (kmCalc.distanceKm <= 0) {
    expr = '0 €';
  } else if (kmCalc.bracket === 'upTo5k') {
    expr = `${dStr} × ${formatNumber(kmCalc.row.upTo5k, lang, 3)}`;
  } else if (kmCalc.bracket === 'mid') {
    expr = `(${dStr} × ${formatNumber(kmCalc.row.midRate, lang, 3)}) + ${formatNumber(kmCalc.row.midFixed, lang)}`;
  } else {
    expr = `${dStr} × ${formatNumber(kmCalc.row.over20k, lang, 3)}`;
  }
  if (kmCalc.distanceKm > 0 && result.isElectric) {
    expr = `[${expr}] × 1,20`;
  }
  if (otherExpenses > 0) {
    expr += ` + ${formatEuro(otherExpenses, lang)}`;
  }
  const exactStr = formatNumber(realTotalExact, lang, 2) + ' €';
  const roundedStr = formatEuro(realTotalRounded, lang);
  return `${cvStr} (${dStr} km) : ${expr} = ${exactStr} → ${roundedStr}`;
}

function hasActiveInvalidDraft() {
  for (const fieldId of invalidDrafts.keys()) {
    const rule = NUMERIC_RULES[fieldId];
    if (!rule || rule.mode === null || rule.mode === state.distanceMode) return true;
  }
  return false;
}

function renderDraftAlerts(lang) {
  const t = messages[lang];
  for (const [fieldId, rule] of Object.entries(NUMERIC_RULES)) {
    const input = el(fieldId);
    if (!input) continue;
    const errId = fieldId + 'DraftError';
    const activeInvalid = invalidDrafts.has(fieldId) && (rule.mode === null || rule.mode === state.distanceMode);
    if (!activeInvalid) {
      el(errId)?.remove();
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-errormessage');
      continue;
    }
    const msgTemplate = rule.integer ? t.invalidIntMsg : t.invalidDraftMsg;
    const msg = msgTemplate
      .replace('{min}', formatNumber(rule.min, lang))
      .replace('{max}', formatNumber(rule.max, lang));
    let note = el(errId);
    if (!note) {
      note = document.createElement('small');
      note.id = errId;
      note.className = 'draft-error';
      note.setAttribute('role', 'alert');
      input.parentElement.insertAdjacentElement('afterend', note);
    }
    note.textContent = msg;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-errormessage', errId);
  }
}

function render() {
  const lang = currentLang();
  const t = messages[lang];
  const card = document.querySelector('.verdict-card');
  const shareBtn = el('share');

  renderDraftAlerts(lang);

  // Sync mode/toggle UI regardless of invalid draft
  for (const id of CV_BUTTON_IDS) {
    const btn = el(id);
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.cv) === state.cv));
  }
  el('modeTrip').setAttribute('aria-pressed', String(state.distanceMode === 'trip'));
  el('modeAnnual').setAttribute('aria-pressed', String(state.distanceMode === 'annual'));
  el('tripPanel').hidden = state.distanceMode !== 'trip';
  el('annualPanel').hidden = state.distanceMode === 'trip';

  if (hasActiveInvalidDraft()) {
    card.classList.remove('is-real', 'is-ten');
    card.classList.add('is-pending');
    el('verdictTitle').textContent = t.calcPendingLabel;
    CK.retractDerivedOutputs(['verdictDiff', 'realTotal', 'tenTotal', 'formulaText', 'countedKm'], { placeholder: '—' });
    el('taxSaved').hidden = true;
    el('evTag').hidden = true;
    el('otherTag').hidden = true;
    el('tenNote').hidden = true;
    el('cap40Warn').hidden = true;
    el('barReal').style.width = '0%';
    el('barTen').style.width = '0%';
    if (shareBtn) shareBtn.disabled = true;
    return;
  }

  if (shareBtn) shareBtn.disabled = false;
  card.classList.remove('is-pending');

  const res = calculateComparison(state);

  // Verdict card state
  card.classList.remove('is-real', 'is-ten');
  if (res.winner === 'real') card.classList.add('is-real');
  else if (res.winner === 'ten') card.classList.add('is-ten');

  el('verdictTitle').textContent = res.winner === 'real'
    ? t.verdictReal
    : res.winner === 'ten' ? t.verdictTen : t.verdictTie;

  if (res.winner === 'real') {
    el('verdictDiff').textContent = t.diffReal.replace('{amount}', formatEuro(res.absDiff, lang));
  } else if (res.winner === 'ten') {
    el('verdictDiff').textContent = t.diffTen.replace('{amount}', formatEuro(res.absDiff, lang));
  } else {
    el('verdictDiff').textContent = t.diffTie;
  }

  const taxSavedEl = el('taxSaved');
  if (res.tmiRate > 0 && res.absDiff > 0) {
    taxSavedEl.hidden = false;
    taxSavedEl.textContent = t.taxSaved
      .replace('{tmi}', String(res.tmiRate))
      .replace('{amount}', formatEuro(res.estimatedTaxDelta, lang));
  } else {
    taxSavedEl.hidden = true;
  }

  el('realTotal').textContent = formatEuro(res.realTotalRounded, lang);
  el('tenTotal').textContent = formatEuro(res.tenCalc.finalRounded, lang);

  const maxBar = Math.max(res.realTotalRounded, res.tenCalc.finalRounded, 1);
  el('barReal').style.width = ((res.realTotalRounded / maxBar) * 100).toFixed(1) + '%';
  el('barTen').style.width = ((res.tenCalc.finalRounded / maxBar) * 100).toFixed(1) + '%';

  el('evTag').hidden = !res.isElectric || res.kmCalc.distanceKm <= 0;
  el('otherTag').hidden = res.otherExpenses <= 0;

  const tenNoteEl = el('tenNote');
  if (res.tenCalc.status === 'floor') {
    tenNoteEl.hidden = false;
    tenNoteEl.textContent = t.floorNote;
  } else if (res.tenCalc.status === 'ceiling') {
    tenNoteEl.hidden = false;
    tenNoteEl.textContent = t.ceilingNote;
  } else if (res.tenCalc.status === 'salaryCap') {
    tenNoteEl.hidden = false;
    tenNoteEl.textContent = t.salaryCapNote;
  } else {
    tenNoteEl.hidden = true;
  }

  el('formulaText').textContent = buildFormulaText(res, lang);
  el('countedKm').textContent = formatNumber(res.countedKm, lang) + ' km';
  el('cap40Warn').hidden = !res.exceeded40;
}

function updateLawReviewBanner() {
  const banner = el('lawReviewBanner');
  if (!banner) return;
  const status = checkReviewDueStatus(new Date());
  banner.hidden = !status.due;
}

function syncInputValuesFromState() {
  el('salary').value = String(state.salary);
  el('evBonus').checked = state.isElectric;
  el('oneWayKm').value = String(state.oneWayKm);
  el('workDays').value = String(state.workDays);
  el('cap40').checked = state.capAt40;
  el('annualKm').value = String(state.annualKm);
  el('otherExpenses').value = String(state.otherExpenses);
  el('tmiRate').value = String(state.tmiRate);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  renderBoldText(el('guideScaleBody'), t.guideScaleBody);
  renderBoldText(el('guideRule10Body'), t.guideRule10Body);
  renderBoldText(el('guide40Body'), t.guide40Body);
  renderBoldText(el('guidePrivacyBody'), t.guidePrivacyBody);
  renderBoldText(el('guideDisclaimerBody'), t.guideDisclaimerBody);
  updateLawReviewBanner();

  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'fr-frais-km', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(LANG_KEY, choice);
    else localStorage.removeItem(LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();

document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === '?' && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Wire inputs with strict non-destructive draft validation
function updateState(patch) {
  state = { ...state, ...patch };
  if (!hasActiveInvalidDraft()) saveState(state);
  render();
}

function handleNumericField(fieldId) {
  const input = el(fieldId);
  const rule = NUMERIC_RULES[fieldId];
  const raw = input.value.trim();
  if (raw === '' || /[eE+]/.test(raw)) {
    invalidDrafts.set(fieldId, input.value);
    render();
    return;
  }
  const normalized = raw.replace(',', '.');
  if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) {
    invalidDrafts.set(fieldId, input.value);
    render();
    return;
  }
  const fracPart = normalized.split('.')[1];
  const n = Number(normalized);
  const tooManyDecimals = fracPart !== undefined && fracPart.length > rule.maxDecimals;
  const badInteger = rule.integer && !Number.isInteger(n);
  if (!Number.isFinite(n) || n < rule.min || n > rule.max || tooManyDecimals || badInteger) {
    invalidDrafts.set(fieldId, input.value);
    render();
    return;
  }
  invalidDrafts.delete(fieldId);
  updateState({ [fieldId]: n });
}

for (const fieldId of Object.keys(NUMERIC_RULES)) {
  const input = el(fieldId);
  input.addEventListener('input', () => handleNumericField(fieldId));
  input.addEventListener('change', () => handleNumericField(fieldId));
}

for (const id of CV_BUTTON_IDS) {
  const btn = el(id);
  btn.addEventListener('click', () => {
    updateState({ cv: Number(btn.dataset.cv) });
  });
}

el('evBonus').addEventListener('change', () => {
  updateState({ isElectric: el('evBonus').checked });
});

el('modeTrip').addEventListener('click', () => {
  updateState({ distanceMode: 'trip' });
});

el('modeAnnual').addEventListener('click', () => {
  if (!hasActiveInvalidDraft()) {
    const res = calculateComparison(state);
    state.annualKm = res.countedKm;
    el('annualKm').value = String(state.annualKm);
    invalidDrafts.delete('annualKm');
  }
  updateState({ distanceMode: 'annual', annualKm: state.annualKm });
});

el('cap40').addEventListener('change', () => {
  updateState({ capAt40: el('cap40').checked });
});

el('tmiRate').addEventListener('change', () => {
  updateState({ tmiRate: Number(el('tmiRate').value) || 0 });
});

// Share / Copy summary (R053 + R102, zero personal salary leaked in URL)
el('share').addEventListener('click', async () => {
  const lang = currentLang();
  const t = messages[lang];
  if (hasActiveInvalidDraft()) {
    showToast(t.shareBlockedToast);
    return;
  }
  const res = calculateComparison(state);
  const verdict = res.winner === 'real' ? t.verdictReal
    : res.winner === 'ten' ? t.verdictTen : t.verdictTie;
  const summaryLines = [
    `${t.appTitle} (${t.regionBadge})`,
    `${t.realBarLabel}: ${formatEuro(res.realTotalRounded, lang)} (${formatNumber(res.countedKm, lang)} km · ${res.cv <= 3 ? '≤3' : res.cv >= 7 ? '≥7' : res.cv} CV${res.isElectric ? ' · +20% EV' : ''})`,
    `${t.tenBarLabel}: ${formatEuro(res.tenCalc.finalRounded, lang)}`,
    `→ ${verdict} (${res.winner === 'tie' ? t.diffTie : '+' + formatEuro(res.absDiff, lang)})`,
    'https://peterkuo.github.io/fr-frais-km/'
  ];
  const text = summaryLines.join('\n');

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.appTitle, text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  if (navigator.clipboard?.writeText || typeof document.execCommand === 'function') {
    try {
      await copyWithSelection(text);
      showToast(t.copiedToast);
      return;
    } catch {}
  }
  showToast(t.copyFailedToast);
});

// Reset with R099 Undo toast
el('reset').addEventListener('click', () => {
  const lang = currentLang();
  const t = messages[lang];
  pendingUndoState = { ...state };
  invalidDrafts.clear();
  state = { ...DEFAULT_STATE };
  saveState(state);
  syncInputValuesFromState();
  render();
  showToast(t.resetToast, {
    durationMs: 4500,
    onUndo: () => {
      if (!pendingUndoState) return;
      invalidDrafts.clear();
      state = { ...pendingUndoState };
      pendingUndoState = null;
      saveState(state);
      syncInputValuesFromState();
      render();
      showToast(messages[currentLang()].undoneToast);
    }
  });
});

async function copyWithSelection(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch { /* Try the selected text below. */ }
  const field = document.createElement('textarea');
  const focus = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  try {
    (document.querySelector('dialog:modal') || document.body).append(field);
    field.focus({ preventScroll: true });
    field.select();
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    field.remove();
    focus?.focus({ preventScroll: true });
  }
}

syncInputValuesFromState();
translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
