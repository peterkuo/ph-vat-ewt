import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en"[^>]*\bdata-region="PH"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msNetCashVal"/);
  assert.match(html, /id="msEwtVal"/);
  assert.match(html, /id="msVatVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual en + tl + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const enKeys = Object.keys(messages.en).sort();
  const tlKeys = Object.keys(messages.tl).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(tlKeys, enKeys);
  assert.deepStrictEqual(zhKeys, enKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages.tl[field], `Missing tl.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.en[k] && messages.tl[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guards: 15% Corporate Professional WC011 EWT & VAT-exclusive base conservation', () => {
  const corp15 = calc.computePhVatEwt({ ...BASE_DEFAULTS, amountPhp: '100000.00', vatStatus: 'vat12', priceBasis: 'excl', ewtTier: 'prof15' }, { evaluationDate: '2026-06-01' });
  assert.equal(corp15.ok, true);
  assert.equal(corp15.netSalesPhp, 10000000);
  assert.equal(corp15.vatAmountPhp, 1200000);
  assert.equal(corp15.grossInvoicePhp, 11200000);
  assert.equal(corp15.ewtAmountPhp, 1500000, '15% Corporate Professional WC011 on PHP 100,000 net must equal PHP 15,000.00');
  assert.equal(corp15.netCashPayablePhp, 9700000, 'Net cash payable must equal PHP 97,000.00');
  assert.equal(corp15.isCorpProf15, true);

  const incl15 = calc.computePhVatEwt({ ...BASE_DEFAULTS, amountPhp: '112000.00', vatStatus: 'vat12', priceBasis: 'incl', ewtTier: 'prof15' }, { evaluationDate: '2026-06-01' });
  assert.equal(incl15.ok, true);
  assert.equal(incl15.netSalesPhp, 10000000);
  assert.equal(incl15.vatAmountPhp, 1200000);
  assert.equal(incl15.ewtAmountPhp, 1500000, 'EWT must be strictly on VAT-exclusive net (15,000), never on gross (16,800)');
  assert.equal(incl15.netCashPayablePhp, 9700000);
});

test('All 34 independent-hand-calculation Oracles match BOTH computePhVatEwt AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computePhVatEwt(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal PHP, negative amounts, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, amountPhp: '-0.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, amountPhp: '1000000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, amountPhp: '100,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, amountPhp: '100000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, vatStatus: 'vat10' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, priceBasis: 'gross' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, ewtTier: 'prof20' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2017-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computePhVatEwt(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('ph-vat-ewt', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/ph-vat-ewt/');
  assert.equal(shell.getCleanShareUrl('ph-vat-ewt', { protocol: 'https:', origin: 'https://example.test', pathname: '/ph-vat-ewt/' }), 'https://example.test/ph-vat-ewt/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, ewtTier: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computePhVatEwt(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
