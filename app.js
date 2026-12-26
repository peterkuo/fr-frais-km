'use strict';

const el = id => document.getElementById(id);
const LANG_KEY = 'fr-frais-km.language';
const STATE_KEY = 'fr-frais-km.state.v1';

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

const CV_BUTTON_IDS = ['cv3', 'cv4', 'cv5', 'cv6', 'cv7'];
const dialog = document.querySelector('dialog');
const language = el('language');
const toast = el('toast');
const toastText = el('toastText');
const undoResetBtn = el('undoReset');

let toastTimer = 0;
let pendingUndoState = null;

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
    try { localStorage.removeItem(STATE_KEY); } catch {}
    state = { ...DEFAULT_STATE };
    syncInputValuesFromState();
    translate();
    banner.hidden = true;
  };
  window.addEventListener('error', showFallback);
  window.addEventListener('unhandledrejection', showFallback);
}
setupGlobalErrorEscape();

function readState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ...DEFAULT_STATE };
    return {
      schemaVersion: 1,
      salary: Number.isFinite(Number(parsed.salary)) ? Math.max(0, Number(parsed.salary)) : DEFAULT_STATE.salary,
      cv: [3, 4, 5, 6, 7].includes(Number(parsed.cv)) ? Number(parsed.cv) : DEFAULT_STATE.cv,
      isElectric: Boolean(parsed.isElectric),
      distanceMode: parsed.distanceMode === 'annual' ? 'annual' : 'trip',
      oneWayKm: Number.isFinite(Number(parsed.oneWayKm)) ? Math.max(0, Number(parsed.oneWayKm)) : DEFAULT_STATE.oneWayKm,
      workDays: Number.isFinite(Number(parsed.workDays)) ? Math.max(0, Number(parsed.workDays)) : DEFAULT_STATE.workDays,
      capAt40: parsed.capAt40 !== false,
      annualKm: Number.isFinite(Number(parsed.annualKm)) ? Math.max(0, Number(parsed.annualKm)) : DEFAULT_STATE.annualKm,
      otherExpenses: Number.isFinite(Number(parsed.otherExpenses)) ? Math.max(0, Number(parsed.otherExpenses)) : DEFAULT_STATE.otherExpenses,
      tmiRate: [0, 11, 30, 41, 45].includes(Number(parsed.tmiRate)) ? Number(parsed.tmiRate) : DEFAULT_STATE.tmiRate
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState(nextState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(nextState));
  } catch {}
}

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

function render() {
  const lang = currentLang();
  const t = messages[lang];
  const res = calculateComparison(state);

  // Verdict card state
  const card = document.querySelector('.verdict-card');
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

  // Sync inputs & toggles
  el('countedKm').textContent = formatNumber(res.countedKm, lang) + ' km';
  for (const id of CV_BUTTON_IDS) {
    const btn = el(id);
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.cv) === res.cv));
  }
  el('modeTrip').setAttribute('aria-pressed', String(res.distanceMode === 'trip'));
  el('modeAnnual').setAttribute('aria-pressed', String(res.distanceMode === 'annual'));
  el('tripPanel').hidden = res.distanceMode !== 'trip';
  el('annualPanel').hidden = res.distanceMode === 'trip';
  el('cap40Warn').hidden = !res.exceeded40;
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

// Wire inputs
function updateState(patch) {
  state = { ...state, ...patch };
  saveState(state);
  render();
}

function readPositiveInput(inputEl, max) {
  const n = Number(inputEl.value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(max, n);
}

el('salary').addEventListener('input', () => {
  updateState({ salary: readPositiveInput(el('salary'), 10000000) });
});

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
  const res = calculateComparison(state);
  state.annualKm = res.countedKm;
  el('annualKm').value = String(state.annualKm);
  updateState({ distanceMode: 'annual', annualKm: state.annualKm });
});

el('oneWayKm').addEventListener('input', () => {
  updateState({ oneWayKm: readPositiveInput(el('oneWayKm'), 500) });
});

el('workDays').addEventListener('input', () => {
  updateState({ workDays: readPositiveInput(el('workDays'), 366) });
});

el('cap40').addEventListener('change', () => {
  updateState({ capAt40: el('cap40').checked });
});

el('annualKm').addEventListener('input', () => {
  updateState({ annualKm: readPositiveInput(el('annualKm'), 300000) });
});

el('otherExpenses').addEventListener('input', () => {
  updateState({ otherExpenses: readPositiveInput(el('otherExpenses'), 100000) });
});

el('tmiRate').addEventListener('change', () => {
  updateState({ tmiRate: Number(el('tmiRate').value) || 0 });
});

// Share / Copy summary (R053 + R102, zero personal salary leaked in URL)
el('share').addEventListener('click', async () => {
  const lang = currentLang();
  const t = messages[lang];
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

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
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
  state = { ...DEFAULT_STATE };
  saveState(state);
  syncInputValuesFromState();
  render();
  showToast(t.resetToast, {
    durationMs: 4500,
    onUndo: () => {
      if (!pendingUndoState) return;
      state = { ...pendingUndoState };
      pendingUndoState = null;
      saveState(state);
      syncInputValuesFromState();
      render();
      showToast(messages[currentLang()].undoneToast);
    }
  });
});

syncInputValuesFromState();
translate();
