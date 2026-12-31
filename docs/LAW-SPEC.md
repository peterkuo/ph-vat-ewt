# LAW-SPEC: Philippines 12% VAT & Expanded Withholding Tax (`ph-vat-ewt`)

## 1. Metadata & Effective Window
- **App Slug**: `ph-vat-ewt`
- **Jurisdiction**: Philippines (PH — Bureau of Internal Revenue / BIR)
- **Statute / Scheme**: NIRC Sec. 106/108 (12% Value-Added Tax, PHP 3M Threshold; EOPT Act RA 11976) & Revenue Regulations No. 2-98 / 11-2018 (Expanded Withholding Tax 0%/1%/2%/5%/10%/15% on VAT-Exclusive Base, BIR Form 2307 & 1601-EQ)
- **Active Law Window**: `2018-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: PHP (₱); exact integer centavos (1 PHP = 100 centavos), rounded half-up (`HALF_UP`) to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Bureau of Internal Revenue (BIR) | Value-Added Tax (12% Standard Rate & PHP 3,000,000 Registration Threshold) | https://www.bir.gov.ph/index.php/tax-information/value-added-tax.html |
| S2 | Bureau of Internal Revenue (BIR) | Expanded Withholding Tax (EWT) Rates & BIR Form 2307 / 1601-EQ (RR 2-98 / RR 11-2018) | https://www.bir.gov.ph/index.php/tax-information/withholding-tax.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `amountPhp` | money | `0.00` .. `1000000000.00` | `100000.00` | Invoice amount in PHP (ungrouped, <=2 decimal places; VAT-exclusive net or VAT-inclusive gross). |
| `vatStatus` | enum | `vat12` \| `nonvat` | `vat12` | `vat12` applies 12% VAT; `nonvat` applies 0% VAT. |
| `priceBasis` | enum | `excl` \| `incl` | `excl` | Whether `amountPhp` is VAT-exclusive net (`excl`) or VAT-inclusive gross (`incl`, `net = round2(gross / 1.12)`). |
| `ewtTier` | enum | `none0` \| `goods1` \| `svc2` \| `rent5` \| `prof5` \| `prof10` \| `prof15` | `prof5` | Statutory BIR EWT tier: `none0` (0% B2C/Exempt), `goods1` (1% Goods WC158/WI158), `svc2` (2% Services/Contractors WC157/WI157), `rent5` (5% Rentals WC100/WI100), `prof5` (5% Ind. Prof. <= PHP 3M WI010), `prof10` (10% Ind. Prof. > PHP 3M / Corp. Prof. <= PHP 720k WC010/WI011), `prof15` (15% Corp. Prof. > PHP 720k WC011). |

### 3.2 Core Statutory Rules (BIR, S1, S2)
1. **12% VAT**: `vat = round2(net * 0.12)` if VAT-registered (`vat12`), else `0`. When `priceBasis = incl` and `vatStatus = vat12`, `net = round2(amountPhp * 100 / 112)` and `vat = amountPhp - net`, guaranteeing zero-centavo conservation (`net + vat === gross`).
2. **EWT Base**: Always calculated on the **VAT-exclusive net amount** (`ewt = round2(net * (ewtRatePct / 100))`), NEVER on the VAT-inclusive gross total.
3. **Corporate Professional 15% Tier (`WC011`)**: Under RR 11-2018 amending RR 2-98, professional/talent/management fees paid to juridical persons (corporations/partnerships) whose gross income for the current year exceeds PHP 720,000 are subject to **15% EWT (`WC011`)** on the VAT-exclusive base (10% `WC010` if <= PHP 720,000 with sworn declaration).
4. **Net Cash Payable**: `netCashPayable = grossInvoice - ewt` (withholding agent issues BIR Form 2307 for `ewt`).

### 3.3 Exact Calculation Algorithm
```text
if vatStatus == "vat12" and priceBasis == "incl":
  netSalesPhp = round_half_up(amountPhp * 100 / 112)
  vatAmountPhp = amountPhp - netSalesPhp
  grossInvoicePhp = amountPhp
elif vatStatus == "vat12":
  netSalesPhp = amountPhp
  vatAmountPhp = round_half_up(netSalesPhp * 12 / 100)
  grossInvoicePhp = netSalesPhp + vatAmountPhp
else:
  netSalesPhp = amountPhp
  vatAmountPhp = 0
  grossInvoicePhp = amountPhp

ewtAmountPhp = round_half_up(netSalesPhp * ewtRatePct / 100)
netCashPayablePhp = grossInvoicePhp - ewtAmountPhp
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Exclusive Net PHP 100,000, 12% VAT, 5% EWT -> VAT 12k, Gross 112k, EWT 5k, Net Cash 107k)**: `amountPhp=100000.00, vatStatus=vat12, priceBasis=excl, ewtTier=prof5, netSalesPhp=100000, vatAmountPhp=12000, grossInvoicePhp=112000, ewtAmountPhp=5000, netCashPayablePhp=107000` (S1, S2).
2. **Case 2 (Inclusive Gross PHP 112,000, 12% VAT, 2% Contractor EWT -> Net 100k, VAT 12k, EWT 2k, Net Cash 110k)**: `amountPhp=112000.00, vatStatus=vat12, priceBasis=incl, ewtTier=svc2, netSalesPhp=100000, vatAmountPhp=12000, grossInvoicePhp=112000, ewtAmountPhp=2000, netCashPayablePhp=110000` (S2).
3. **Case 3 (Exclusive Net PHP 100,000, 12% VAT, 10% EWT -> VAT 12k, EWT 10k, Net Cash 102k)**: `amountPhp=100000.00, vatStatus=vat12, priceBasis=excl, ewtTier=prof10, netSalesPhp=100000, vatAmountPhp=12000, grossInvoicePhp=112000, ewtAmountPhp=10000, netCashPayablePhp=102000` (S2).
4. **Case 4 (Exclusive Net PHP 100,000, 12% VAT, 15% Corp Prof WC011 EWT -> VAT 12k, EWT 15k, Net Cash 97k)**: `amountPhp=100000.00, vatStatus=vat12, priceBasis=excl, ewtTier=prof15, netSalesPhp=100000, vatAmountPhp=12000, grossInvoicePhp=112000, ewtAmountPhp=15000, netCashPayablePhp=97000` (S2).
5. **Case 5 (Non-VAT Net PHP 50,000, 5% EWT -> VAT 0, EWT 2,500, Net Cash 47,500)**: `amountPhp=50000.00, vatStatus=nonvat, priceBasis=excl, ewtTier=prof5, netSalesPhp=50000, vatAmountPhp=0, grossInvoicePhp=50000, ewtAmountPhp=2500, netCashPayablePhp=47500` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Philippines BIR 12% VAT and 2%/5%/10%/15% EWT on VAT-exclusive base across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B10 | `implementation-bug` | Runtime `calc.js` (`EWT_PRESETS`) omits statutory 15% Corporate Professional EWT tier (WC011), failing Case 4; kept as DRAFT (HIGH priority). | S1, S2 |
| 2026-12-31 | calculator-kit v1.2 upgrade | `verified-enacted-in-force` | Added statutory 15% Corporate Professional EWT tier (`prof15`, ATC `WC011`), migrated to single-source-of-truth `descriptor.json` + compiled `calc.js`, verified all 5 LAW-SPEC cases & 34 independent hand-calculated Oracles. | S1, S2 |
