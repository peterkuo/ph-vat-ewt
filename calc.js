/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.phVatEwtCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('ph-vat-ewt: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "ph-vat-ewt-2026",
    region: "PH",
    taxYear: 2026,
    effectiveFrom: "2018-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Bureau of Internal Revenue (BIR) — NIRC Sec. 106/108 (EOPT Act RA 11976), RR 2-98 & RR 11-2018",
    officialUrl: "https://www.bir.gov.ph/index.php/tax-information/value-added-tax.html",
    currency: "PHP",
    timeZone: "Asia/Manila"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'ph-vat-ewt-state-v2',
    mirrorV2: 'ph-vat-ewt-mirror-v2',
    optIn: 'ph-vat-ewt-optin-v2',
    optInGen: 'ph-vat-ewt-optingen-v2',
    lang: 'ph-vat-ewt-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "amountPhp": "100000.00",
  "vatStatus": "vat12",
  "priceBasis": "excl",
  "ewtTier": "prof5"
});

  const PRESETS = Object.freeze({
  "prof5_100k": {
    "amountPhp": "100000.00",
    "vatStatus": "vat12",
    "priceBasis": "excl",
    "ewtTier": "prof5"
  },
  "svc2_incl112k": {
    "amountPhp": "112000.00",
    "vatStatus": "vat12",
    "priceBasis": "incl",
    "ewtTier": "svc2"
  },
  "corp15_100k": {
    "amountPhp": "100000.00",
    "vatStatus": "vat12",
    "priceBasis": "excl",
    "ewtTier": "prof15"
  },
  "nonvat5_50k": {
    "amountPhp": "50000.00",
    "vatStatus": "nonvat",
    "priceBasis": "excl",
    "ewtTier": "prof5"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computePhVatEwt: evaluate,
    evaluateRuntimeWithDrafts
  });
});
