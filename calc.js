'use strict';

// Philippine 12% VAT (NIRC Sec. 106/108) & Expanded Withholding Tax (EWT, BIR RR 2-98 / RR 11-2018)
// pure calculation engine. All monetary values use integer centavos (1 PHP = 100 centavos)
// to eliminate floating-point drift and guarantee exact accounting conservation:
//   vatableSalesCents + vatCents === grossInvoiceCents
//   grossInvoiceCents - ewtCents === netCashCents

const LAW_META = Object.freeze({
  region: 'PH',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2026-12-31',
  authority: 'Bureau of Internal Revenue (BIR) — NIRC Sec. 106/108, RR 2-98 & RR 11-2018 (EOPT Act RA 11976)',
  officialUrl: 'https://www.bir.gov.ph/'
});

const VAT_RATE_BPS = 1200; // 12.00%
const MAX_AMOUNT_CENTS = 100_000_000_000; // PHP 1,000,000,000.00

const EWT_PRESETS = Object.freeze({
  svc2: Object.freeze({ id: 'svc2', rateBps: 200, pct: 2, atc: 'WC157 / WI157', labelKey: 'ewtSvc2' }),
  rent5: Object.freeze({ id: 'rent5', rateBps: 500, pct: 5, atc: 'WC100 / WI100', labelKey: 'ewtRent5' }),
  prof5: Object.freeze({ id: 'prof5', rateBps: 500, pct: 5, atc: 'WI010', labelKey: 'ewtProf5' }),
  prof10: Object.freeze({ id: 'prof10', rateBps: 1000, pct: 10, atc: 'WC010 / WI011', labelKey: 'ewtProf10' }),
  goods1: Object.freeze({ id: 'goods1', rateBps: 100, pct: 1, atc: 'WC158 / WI158', labelKey: 'ewtGoods1' }),
  none0: Object.freeze({ id: 'none0', rateBps: 0, pct: 0, atc: 'N/A', labelKey: 'ewtNone0' })
});

const DIRECTIONS = Object.freeze(['excl', 'incl', 'net']);
const REGIMES = Object.freeze(['vat12', 'nonvat']);

function parseUtcDate(isoDate) {
  if (typeof isoDate !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return null;
  }
  return { year, month, day, ms };
}

function isReviewDue(nowInput = new Date(), meta = LAW_META) {
  const dueParsed = parseUtcDate(meta?.reviewDue);
  if (!dueParsed) return false;
  const dueEndMs = Date.UTC(dueParsed.year, dueParsed.month - 1, dueParsed.day, 23, 59, 59, 999);
  let nowMs;
  if (typeof nowInput === 'string') {
    const parsed = parseUtcDate(nowInput);
    nowMs = parsed ? Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0, 0) : Date.now();
  } else if (nowInput instanceof Date) {
    nowMs = nowInput.getTime();
  } else if (typeof nowInput === 'number' && Number.isFinite(nowInput)) {
    nowMs = nowInput;
  } else {
    nowMs = Date.now();
  }
  return nowMs > dueEndMs;
}

function formatUtcIsoDate(ms) {
  const d = new Date(ms);
  const y = String(d.getUTCFullYear()).padStart(4, '0');
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getBir2307QuarterInfo(isoDateStr) {
  const parsed = parseUtcDate(isoDateStr);
  const now = new Date();
  const base = parsed || {
    year: now.getUTCFullYear(),
    month: now.getUTCMonth() + 1,
    day: now.getUTCDate(),
    ms: Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  };
  const quarter = Math.floor((base.month - 1) / 3) + 1;
  const quarterEndMonth = quarter * 3; // 3, 6, 9, 12 (1-indexed)
  // BIR Form 1601-EQ & 2307 quarterly deadline: last day of month following close of quarter (DST-safe UTC).
  const deadlineMs = Date.UTC(base.year, quarterEndMonth + 1, 0);
  // Monthly remittance 0619-E (10th day of month following withholding, for months 1 & 2 of quarter).
  const monthlyRemitMs = Date.UTC(base.year, base.month, 10);
  return {
    invoiceDate: formatUtcIsoDate(base.ms),
    year: base.year,
    quarter,
    quarterLabel: `Q${quarter} ${base.year}`,
    quarterDeadline: formatUtcIsoDate(deadlineMs),
    monthlyRemitDate: formatUtcIsoDate(monthlyRemitMs)
  };
}

function pesosToCents(pesosInput, fallbackCents = 5_000_000) {
  if (typeof pesosInput === 'string') {
    const cleaned = pesosInput.replace(/[\s,₱]/g, '').trim();
    if (!cleaned) return fallbackCents;
    const n = Number(cleaned);
    if (!Number.isFinite(n)) return fallbackCents;
    return Math.min(MAX_AMOUNT_CENTS, Math.max(0, Math.round(n * 100)));
  }
  const n = Number(pesosInput);
  if (!Number.isFinite(n)) return fallbackCents;
  return Math.min(MAX_AMOUNT_CENTS, Math.max(0, Math.round(n * 100)));
}

function clampCents(centsInput, fallbackCents = 5_000_000) {
  const n = Number(centsInput);
  if (!Number.isFinite(n)) return fallbackCents;
  return Math.min(MAX_AMOUNT_CENTS, Math.max(0, Math.round(n)));
}

function normalizeState(input = {}) {
  const amountCents = clampCents(input.amountCents, 5_000_000); // Default PHP 50,000.00
  const direction = DIRECTIONS.includes(input.direction) ? input.direction : 'excl';
  const regime = REGIMES.includes(input.regime) ? input.regime : 'vat12';
  const ewtPreset = Object.hasOwn(EWT_PRESETS, input.ewtPreset) ? input.ewtPreset : 'svc2';
  const cleanText = (val, maxLen = 80) => typeof val === 'string' ? val.slice(0, maxLen) : '';
  const parsedDate = parseUtcDate(input.invoiceDate);
  return {
    amountCents,
    direction,
    regime,
    ewtPreset,
    sellerName: cleanText(input.sellerName, 80),
    sellerTin: cleanText(input.sellerTin, 32),
    buyerName: cleanText(input.buyerName, 80),
    buyerTin: cleanText(input.buyerTin, 32),
    invoiceNo: cleanText(input.invoiceNo, 32),
    itemDesc: cleanText(input.itemDesc, 100),
    invoiceDate: parsedDate ? formatUtcIsoDate(parsedDate.ms) : ''
  };
}

function calculatePhTax(input = {}) {
  const cfg = typeof input.amountCents === 'number' && DIRECTIONS.includes(input.direction)
    ? input
    : normalizeState(input);
  const vatRateBps = cfg.regime === 'nonvat' ? 0 : VAT_RATE_BPS;
  const preset = EWT_PRESETS[cfg.ewtPreset] || EWT_PRESETS.svc2;
  const ewtRateBps = preset.rateBps;
  const amountCents = clampCents(cfg.amountCents, 0);

  let vatableSalesCents = 0;
  let vatCents = 0;
  let grossInvoiceCents = 0;

  if (cfg.direction === 'excl') {
    vatableSalesCents = amountCents;
    vatCents = Math.round((vatableSalesCents * vatRateBps) / 10000);
    grossInvoiceCents = vatableSalesCents + vatCents;
  } else if (cfg.direction === 'incl') {
    grossInvoiceCents = amountCents;
    vatableSalesCents = vatRateBps === 0
      ? grossInvoiceCents
      : Math.round((grossInvoiceCents * 10000) / (10000 + vatRateBps));
    vatCents = grossInvoiceCents - vatableSalesCents;
  } else {
    // Target Net Cash Receivable -> solve Vatable Sales base: net = base * (1 + vat - ewt)
    const netMultiplierBps = 10000 + vatRateBps - ewtRateBps;
    vatableSalesCents = netMultiplierBps > 0
      ? Math.round((amountCents * 10000) / netMultiplierBps)
      : amountCents;
    vatCents = Math.round((vatableSalesCents * vatRateBps) / 10000);
    grossInvoiceCents = vatableSalesCents + vatCents;
  }

  // EWT is strictly computed on the VAT-exclusive base (vatableSalesCents), per BIR RR 2-98.
  const ewtCents = Math.round((vatableSalesCents * ewtRateBps) / 10000);
  const netCashCents = grossInvoiceCents - ewtCents;
  const targetDeltaCents = cfg.direction === 'net' ? netCashCents - amountCents : 0;

  return {
    regime: cfg.regime,
    direction: cfg.direction,
    vatRatePct: vatRateBps / 100,
    ewtPreset: preset.id,
    ewtRatePct: preset.pct,
    ewtAtc: preset.atc,
    inputCents: amountCents,
    vatableSalesCents,
    vatCents,
    grossInvoiceCents,
    ewtCents,
    netCashCents,
    targetDeltaCents
  };
}

function formatPhp(cents) {
  const safe = Number.isFinite(cents) ? Math.round(cents) : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const pesos = Math.floor(abs / 100);
  const dec = String(abs % 100).padStart(2, '0');
  return `${sign}₱${pesos.toLocaleString('en-US')}.${dec}`;
}

function formatPhpNumber(cents) {
  const safe = Number.isFinite(cents) ? Math.round(cents) : 0;
  const abs = Math.abs(safe);
  const pesos = Math.floor(abs / 100);
  const dec = String(abs % 100).padStart(2, '0');
  return `${pesos}.${dec}`;
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    VAT_RATE_BPS,
    MAX_AMOUNT_CENTS,
    EWT_PRESETS,
    DIRECTIONS,
    REGIMES,
    parseUtcDate,
    isReviewDue,
    getBir2307QuarterInfo,
    pesosToCents,
    clampCents,
    normalizeState,
    calculatePhTax,
    formatPhp,
    formatPhpNumber
  };
}
