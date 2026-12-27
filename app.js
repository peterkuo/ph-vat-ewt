'use strict';

const el = id => document.getElementById(id);
const stateKey = 'ph-vat-ewt.state.v1';
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  amountCents: 5_000_000, // PHP 50,000.00 default realistic example
  direction: 'excl',
  regime: 'vat12',
  ewtPreset: 'svc2',
  sellerName: '',
  sellerTin: '',
  buyerName: '',
  buyerTin: '',
  invoiceNo: '',
  itemDesc: '',
  invoiceDate: ''
});

const SAMPLE_STATE = Object.freeze({
  schemaVersion: 1,
  amountCents: 75_000_00, // PHP 75,000.00
  direction: 'excl',
  regime: 'vat12',
  ewtPreset: 'prof10',
  sellerName: 'Manila Digital Advisory Inc.',
  sellerTin: '009-412-880-000',
  buyerName: 'Metro Ayala Holdings Corp.',
  buyerTin: '000-183-902-000',
  invoiceNo: 'SI-2026-0418',
  itemDesc: 'Systems Architecture & Tax Compliance Consulting',
  invoiceDate: '2026-12-27'
});

let state = loadState();
let activeTab = 'calc';
let undoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? (options.canUndo ? 4000 : 2000);
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
  } else if (undoBtn) {
    undoBtn.hidden = true;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeState(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeState(DEFAULT_STATE);
    return normalizeState(parsed);
  } catch {
    return normalizeState(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

function currentLang() {
  return detectLanguage(navigator.languages, navigator.language);
}

function applyLabels() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;

  const verNode = el('version');
  if (verNode && typeof RELEASE === 'string') verNode.textContent = RELEASE;

  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const helpBtn = el('help');
  if (helpBtn) helpBtn.setAttribute('aria-label', t.help);
  const closeBtn = el('close');
  if (closeBtn) closeBtn.setAttribute('aria-label', t.close);
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : 'v001';
    const params = new URLSearchParams({ app: 'ph-vat-ewt', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
}

function setMobileTab(tab) {
  activeTab = tab === 'invoice' ? 'invoice' : 'calc';
  const isCalc = activeTab === 'calc';
  el('tabCalc').setAttribute('aria-selected', String(isCalc));
  el('tabInvoice').setAttribute('aria-selected', String(!isCalc));
  el('panelCalc').classList.toggle('is-active', isCalc);
  el('panelInvoice').classList.toggle('is-active', !isCalc);
}

function buildPlainSummary(res, t) {
  const lines = [
    `PH ${res.regime === 'vat12' ? '12% VAT' : 'Non-VAT'} & EWT Summary`,
    `${res.regime === 'vat12' ? t.bdBase : t.bdBaseNonVat}: ${formatPhp(res.vatableSalesCents)}`,
    `${res.regime === 'vat12' ? t.bdVat : t.bdVatZero}: ${formatPhp(res.vatCents)}`,
    `${t.bdGross}: ${formatPhp(res.grossInvoiceCents)}`,
    `EWT (${res.ewtRatePct}% · ${res.ewtAtc}): −${formatPhp(res.ewtCents)}`,
    `${t.heroNetLabel}: ${formatPhp(res.netCashCents)}`
  ];
  if (state.invoiceNo.trim()) lines.splice(1, 0, `Invoice No: ${state.invoiceNo.trim()}`);
  return lines.join('\n');
}

function render() {
  const t = messages[currentLang()];
  state = normalizeState(state);
  const res = calculatePhTax(state);

  // Cross-year review warning (R130): show subtle yellow banner when past LAW_META.reviewDue, keep open.
  const expiryBanner = el('lawExpiryBanner');
  if (expiryBanner) {
    expiryBanner.hidden = !isReviewDue(new Date(), LAW_META);
  }

  // Toggle pressed states
  for (const btn of document.querySelectorAll('[data-dir]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.dir === state.direction));
  }
  for (const btn of document.querySelectorAll('[data-regime]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.regime === state.regime));
  }
  for (const btn of document.querySelectorAll('[data-ewt]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.ewt === state.ewtPreset));
  }
  for (const chip of document.querySelectorAll('[data-preset]')) {
    const presetCents = Math.round(Number(chip.dataset.preset) * 100);
    chip.setAttribute('aria-pressed', String(presetCents === state.amountCents));
  }

  // Sync numeric and detail inputs if not actively focused
  const amountInput = el('amountInput');
  if (document.activeElement !== amountInput) {
    amountInput.value = formatPhpNumber(state.amountCents);
  }
  const detailIds = ['sellerName', 'sellerTin', 'buyerName', 'buyerTin', 'invoiceNo', 'itemDesc', 'invoiceDate'];
  for (const id of detailIds) {
    const input = el(id);
    if (input && document.activeElement !== input) {
      input.value = state[id] || '';
    }
  }

  // Hero labels & metrics (mobile + desktop)
  const isVat = res.regime === 'vat12';
  const vatPill = isVat ? '12% VAT' : 'Non-VAT';
  const ewtPill = res.ewtRatePct > 0 ? `${res.ewtRatePct}% EWT (${res.ewtAtc})` : '0% EWT';
  const pillText = `${vatPill} · ${ewtPill}`;
  const netStr = formatPhp(res.netCashCents);
  const grossStr = formatPhp(res.grossInvoiceCents);
  const ewtStr = formatPhp(res.ewtCents);
  const subText = t.heroSub.replaceAll('{gross}', grossStr).replaceAll('{ewt}', ewtStr);
  const netLabel = isVat ? t.heroNetLabel : t.heroNetNonVatLabel;

  el('mobileHeroLabel').textContent = netLabel;
  el('mobileStatusPill').textContent = pillText;
  el('mobileHeroOutput').textContent = netStr;
  el('mobileHeroSub').textContent = subText;

  el('heroLabel').textContent = netLabel;
  el('statusPill').textContent = pillText;
  el('heroOutput').textContent = netStr;
  el('heroSub').textContent = subText;

  const deltaNode = el('targetDeltaNote');
  if (res.direction === 'net' && res.targetDeltaCents !== 0) {
    const sign = res.targetDeltaCents > 0 ? '+' : '−';
    const absDelta = formatPhp(Math.abs(res.targetDeltaCents));
    deltaNode.textContent = t.targetDeltaNote.replaceAll('{delta}', `${sign}${absDelta}`);
    deltaNode.hidden = false;
  } else {
    deltaNode.hidden = true;
  }

  // Breakdown cards
  el('bdLabelBase').textContent = isVat ? t.bdBase : t.bdBaseNonVat;
  el('bdValBase').textContent = formatPhp(res.vatableSalesCents);
  el('bdLabelVat').textContent = isVat ? t.bdVat : t.bdVatZero;
  el('bdValVat').textContent = formatPhp(res.vatCents);
  el('bdValGross').textContent = grossStr;
  el('bdLabelEwt').textContent = t.bdEwt
    .replaceAll('{pct}', String(res.ewtRatePct))
    .replaceAll('{atc}', res.ewtAtc);
  el('bdValEwt').textContent = res.ewtCents > 0 ? `−${ewtStr}` : formatPhp(0);

  // BIR Service Invoice & 2307 Preview Sheet
  const qInfo = getBir2307QuarterInfo(state.invoiceDate);
  el('docTitle').textContent = isVat ? t.docTitle : t.docTitleNonVat;
  el('docInvNo').textContent = state.invoiceNo.trim() || t.docInvNoFallback;
  el('docInvDate').textContent = qInfo.invoiceDate;
  el('docSellerName').textContent = state.sellerName.trim() || t.docIssuerFallback;
  el('docSellerTin').textContent = state.sellerTin.trim() ? `TIN: ${state.sellerTin.trim()}` : 'TIN: —';
  el('docBuyerName').textContent = state.buyerName.trim() || t.docBuyerFallback;
  el('docBuyerTin').textContent = state.buyerTin.trim() ? `TIN: ${state.buyerTin.trim()}` : 'TIN: —';
  el('docDescCell').textContent = state.itemDesc.trim() || t.docDescFallback;
  el('docCellBase').textContent = formatPhp(res.vatableSalesCents);
  el('docRowBaseLabel').textContent = isVat ? t.docRowBase : t.docRowBaseNonVat;
  el('docRowBaseVal').textContent = formatPhp(res.vatableSalesCents);
  el('docRowVatLabel').textContent = isVat ? t.docRowVat : t.docRowVatZero;
  el('docRowVatVal').textContent = formatPhp(res.vatCents);
  el('docRowGrossVal').textContent = grossStr;
  el('docRowEwtLabel').textContent = t.docRowEwt.replaceAll('{pct}', String(res.ewtRatePct));
  el('docRowEwtVal').textContent = res.ewtCents > 0 ? `−${ewtStr}` : formatPhp(0);
  el('docRowNetVal').textContent = netStr;
  el('docQuarterNote').textContent = t.docQuarterNote
    .replaceAll('{quarter}', qInfo.quarterLabel)
    .replaceAll('{deadline}', qInfo.quarterDeadline);
}

// Event wiring
el('tabCalc').onclick = () => setMobileTab('calc');
el('tabInvoice').onclick = () => setMobileTab('invoice');

el('amountInput').oninput = e => {
  state.amountCents = pesosToCents(e.target.value, 0);
  saveState();
  render();
};

el('amountInput').onblur = () => {
  el('amountInput').value = formatPhpNumber(state.amountCents);
};

for (const chip of document.querySelectorAll('[data-preset]')) {
  chip.onclick = () => {
    state.amountCents = Math.round(Number(chip.dataset.preset) * 100);
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-dir]')) {
  btn.onclick = () => {
    state.direction = btn.dataset.dir;
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-regime]')) {
  btn.onclick = () => {
    state.regime = btn.dataset.regime;
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-ewt]')) {
  btn.onclick = () => {
    state.ewtPreset = btn.dataset.ewt;
    saveState();
    render();
  };
}

for (const id of ['sellerName', 'sellerTin', 'buyerName', 'buyerTin', 'invoiceNo', 'itemDesc', 'invoiceDate']) {
  const input = el(id);
  if (input) {
    input.oninput = e => {
      state[id] = e.target.value;
      saveState();
      render();
    };
  }
}

el('copySummaryBtn').onclick = async () => {
  const t = messages[currentLang()];
  const summary = buildPlainSummary(calculatePhTax(state), t);
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(summary);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = summary;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFailed);
  } catch {
    showToast(t.copyFailed);
  }
};

el('loadSampleBtn').onclick = () => {
  const t = messages[currentLang()];
  undoSnapshot = { ...state };
  state = normalizeState(SAMPLE_STATE);
  el('detailsBox').open = true;
  saveState();
  render();
  showToast(t.sampleLoaded, { canUndo: true });
};

el('resetBtn').onclick = () => {
  const t = messages[currentLang()];
  undoSnapshot = { ...state };
  state = normalizeState(DEFAULT_STATE);
  saveState();
  render();
  showToast(t.resetDone, { canUndo: true });
};

undoBtn.onclick = () => {
  if (!undoSnapshot) return;
  state = normalizeState(undoSnapshot);
  undoSnapshot = null;
  saveState();
  render();
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
  toast.classList.remove('show');
};

el('printBtn').onclick = () => {
  if (typeof window.print === 'function') window.print();
};

el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

applyLabels();
render();
