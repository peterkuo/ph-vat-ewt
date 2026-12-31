# LAW-SPEC: Philippines 12% VAT & Expanded Withholding Tax (`ph-vat-ewt`)

## 1. Metadata & Effective Window
- **App Slug**: `ph-vat-ewt`
- **Jurisdiction**: Philippines (PH — Bureau of Internal Revenue / BIR)
- **Statute / Scheme**: NIRC Sec. 106/108 (12% Value-Added Tax, PHP 3M Threshold) & Revenue Regulations No. 2-98 / 11-2018 (Expanded Withholding Tax 2%/5%/10%/15% on VAT-Exclusive Base, BIR Form 2307)
- **Active Law Window**: `2018-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: PHP (₱); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Bureau of Internal Revenue (BIR) | Value-Added Tax (12% Standard Rate & PHP 3,000,000 Registration Threshold) | https://www.bir.gov.ph/index.php/tax-information/value-added-tax.html |
| S2 | Bureau of Internal Revenue (BIR) | Expanded Withholding Tax (EWT) Rates & BIR Form 2307 / 1601-EQ | https://www.bir.gov.ph/index.php/tax-information/withholding-tax.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `amountPhp` | number | `>= 0` | `100000` | Invoice amount in PHP (either VAT-exclusive net or VAT-inclusive gross). |
| `vatRegistered` | boolean | `true` \| `false` | `true` | `true` applies 12% VAT; `false` applies 0% VAT. |
| `isVatInclusive` | boolean | `true` \| `false` | `false` | Whether `amountPhp` already includes 12% VAT (`net = gross / 1.12`). |
| `ewtRatePct` | number | `0` \| `1` \| `2` \| `5` \| `10` \| `15` | `5` | Statutory EWT rate (`2%` contractors, `5%` rentals & individual prof <=PHP 3M, `10%` individual prof >PHP 3M / corp <=PHP 720k, `15%` corp >PHP 720k). |

### 3.2 Core Statutory Rules (BIR, S1, S2)
1. **12% VAT**: `vat = round2(net * 0.12)` if VAT-registered, else `0`.
2. **EWT Base**: Always calculated on the **VAT-exclusive net amount** (`ewt = round2(net * (ewtRatePct / 100))`), NEVER on the VAT-inclusive gross total.
3. **Net Cash Payable**: `netCashPayable = round2(grossInvoice - ewt)` (withholding agent issues BIR Form 2307 for `ewt`).

### 3.3 Exact Calculation Algorithm
```text
if vatRegistered and isVatInclusive:
  net = round2(amountPhp / 1.12)
  vat = round2(amountPhp - net)
  gross = round2(amountPhp)
elif vatRegistered:
  net = round2(amountPhp)
  vat = round2(net * 0.12)
  gross = round2(net + vat)
else:
  net = round2(amountPhp)
  vat = 0
  gross = net
ewt = round2(net * (ewtRatePct / 100))
netCashPayable = round2(gross - ewt)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Exclusive Net PHP 100,000, 12% VAT, 5% EWT -> VAT 12k, Gross 112k, EWT 5k, Net Cash 107k)**: `amountPhp=100000, vatRegistered=true, isVatInclusive=false, ewtRatePct=5, net=100000, vat=12000, gross=112000, ewt=5000, netCashPayable=107000` (S1, S2).
2. **Case 2 (Inclusive Gross PHP 112,000, 12% VAT, 2% Contractor EWT -> Net 100k, VAT 12k, EWT 2k, Net Cash 110k)**: `amountPhp=112000, vatRegistered=true, isVatInclusive=true, ewtRatePct=2, net=100000, vat=12000, gross=112000, ewt=2000, netCashPayable=110000` (S2).
3. **Case 3 (Exclusive Net PHP 100,000, 12% VAT, 10% EWT -> VAT 12k, EWT 10k, Net Cash 102k)**: `amountPhp=100000, vatRegistered=true, isVatInclusive=false, ewtRatePct=10, net=100000, vat=12000, gross=112000, ewt=10000, netCashPayable=102000` (S2).
4. **Case 4 (Exclusive Net PHP 100,000, 12% VAT, 15% Corp Prof EWT -> VAT 12k, EWT 15k, Net Cash 97k)**: `amountPhp=100000, vatRegistered=true, isVatInclusive=false, ewtRatePct=15, net=100000, vat=12000, gross=112000, ewt=15000, netCashPayable=97000` (S2).
5. **Case 5 (Non-VAT Net PHP 50,000, 5% EWT -> VAT 0, EWT 2,500, Net Cash 47,500)**: `amountPhp=50000, vatRegistered=false, isVatInclusive=false, ewtRatePct=5, net=50000, vat=0, gross=50000, ewt=2500, netCashPayable=47500` (S1).

## 5. Uncertainties & Open Questions
- **Runtime MISMATCH (HIGH)**: `calc.js:21-28` (`EWT_PRESETS`) and `index.html:102-135` omit the statutory 15% Corporate Professional EWT tier (`WC011`, corporate gross > PHP 720,000), failing Section 4 Case 4 (`15%` EWT = PHP 15,000, Net Cash = PHP 97,000); Cases 1, 2, 3, and 5 pass.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Philippines BIR 12% VAT and 2%/5%/10%/15% EWT on VAT-exclusive base across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B10 | `implementation-bug` | Runtime `calc.js` (`EWT_PRESETS`) omits statutory 15% Corporate Professional EWT tier (WC011), failing Case 4; kept as DRAFT (HIGH priority). | S1, S2 |
