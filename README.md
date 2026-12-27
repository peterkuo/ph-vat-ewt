# PH VAT 12% & EWT Invoice

An offline-first Philippine BIR 12% VAT & Expanded Withholding Tax (EWT) invoice calculator (`data-region="PH"`). Compute VAT-exclusive, VAT-inclusive, and target net cash receivable amounts with zero-centavo rounding drift, preview a BIR Service Invoice & Form 2307 summary, and print clean A4 documents — 100% locally in your browser.

> **Applicable Region**: Philippines (`PH`). Based on 2025–2026 BIR rules (NIRC Sec. 106/108, Ease of Paying Taxes Act RA 11976, RR 2-98 & RR 11-2018). For local estimation and reference only — not official tax, accounting, or legal advice.

## Features

- **3 Calculation Directions**:
  - **Excl. VAT**: Vatable Sales → +12% VAT → Gross Invoice → −EWT → Net Cash Receivable
  - **Incl. VAT**: Gross Invoice → extract Vatable Sales & 12% VAT (`vatableSales + vat === gross` exactly) → −EWT → Net Cash Receivable
  - **Target Net**: Desired Net Cash Receivable → required Vatable Sales, 12% VAT, Gross Invoice, and EWT
- **VAT Regimes**: VAT-Registered (12% VAT) and Non-VAT (0% VAT).
- **BIR Form 2307 EWT Presets (computed strictly on VAT-exclusive base)**:
  - `2%` Services / Contractors (`WC157 / WI157`)
  - `5%` Rentals — Real / Equipment (`WC100 / WI100`)
  - `5%` Professional Fees ≤ ₱3M (`WI010`)
  - `10%` Professional Fees > ₱3M or Corporations (`WC010 / WI011`)
  - `1%` Goods Supplier (`WC158 / WI158`)
  - `0%` No EWT (B2C / Exempt)
- **BIR Service Invoice & Form 2307 Preview**: Optional local-only supplier/buyer details, TIN, invoice number, UTC-safe BIR 2307 quarterly 1601-EQ deadline, one-click sample loader, Undo toast, and clean A4 `@media print` layout.
- **100% Local & Portable**: Zero external CDNs, zero uploads, installable PWA, and standalone single-file `offline.html` (`Ctrl+S` / `⌘S`).

## Development & Verification

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs . --strict
node ../webapp-kit/tools/stability-smoke.mjs .
node tools/preview.mjs
```

## Author & License

Created by **TaiOne** · [MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
