'use strict';

// (A)-class Philippines-specific app (Beta): single-language English [en].
// Unsupported browser languages fall back to English per webapp-kit/languages.md (R127).
const APP_LANGS = ['en'];

const messages = {
  "en": {
    "name": "English",
    "appTitle": "PH VAT 12% & EWT Invoice",
    "regionBadge": "PH · BIR",
    "help": "Help & BIR Rules",
    "close": "Close",
    "tabCalc": "Calculator",
    "tabInvoice": "Invoice & 2307",
    "expiryBanner": "Tax-year review due after 2026-12-31. Calculations remain open for reference; verify latest BIR issuances before filing.",
    "heroNetLabel": "Net Cash Receivable",
    "heroNetNonVatLabel": "Net Cash Receivable (Non-VAT)",
    "heroSub": "Gross Invoice {gross} − EWT {ewt} (BIR 2307)",
    "targetDeltaNote": "Rounded to nearest centavo ({delta} vs target net)",
    "bdBase": "Vatable Sales (Net of VAT)",
    "bdBaseNonVat": "Gross Sales (Non-VAT)",
    "bdVat": "+12% VAT",
    "bdVatZero": "0% VAT (Non-VAT)",
    "bdGross": "Total Invoice Amount",
    "bdEwt": "−EWT ({pct}% · {atc})",
    "amountLabel": "Amount (PHP ₱)",
    "dirLabel": "Input Basis",
    "dirExcl": "Excl. VAT",
    "dirIncl": "Incl. VAT",
    "dirNet": "Target Net",
    "regimeLabel": "Taxpayer VAT Status",
    "regimeVat12": "VAT-Registered (12%)",
    "regimeNonVat": "Non-VAT (0% VAT)",
    "ewtLabel": "Expanded Withholding Tax (EWT · Form 2307)",
    "ewtSvc2": "Services / Contractors",
    "ewtRent5": "Rentals (Real / Equip.)",
    "ewtProf5": "Prof. Fee (≤ ₱3M)",
    "ewtProf10": "Prof. Fee (> ₱3M / Corp)",
    "ewtGoods1": "Goods Supplier",
    "ewtNone0": "No EWT (B2C / Exempt)",
    "detailsSummary": "Optional Invoice & BIR 2307 Details (Local only)",
    "sellerNameLabel": "Supplier / Payee Name",
    "sellerTinLabel": "Supplier TIN",
    "buyerNameLabel": "Buyer / Withholding Agent",
    "buyerTinLabel": "Buyer TIN",
    "invoiceNoLabel": "Service Invoice No.",
    "invoiceDateLabel": "Invoice Date (UTC)",
    "itemDescLabel": "Service / Goods Description",
    "loadSample": "Load Sample",
    "copySummary": "Copy Summary",
    "printInvoice": "Print / A4 PDF",
    "resetBtn": "Reset",
    "docTitle": "SERVICE INVOICE & EWT SUMMARY",
    "docTitleNonVat": "NON-VAT SERVICE INVOICE & EWT",
    "docSubtitle": "Philippines BIR Format Reference (EOPT Act RA 11976 · Form 2307)",
    "docIssuerFallback": "Supplier / Payee (Optional)",
    "docBuyerFallback": "Buyer / Withholding Agent (Optional)",
    "docDescFallback": "Professional / Contracted Services",
    "docInvNoFallback": "SI-2026-001",
    "docLineDesc": "Description",
    "docLineAmount": "Amount (PHP)",
    "docRowBase": "Vatable Sales (Net of 12% VAT)",
    "docRowBaseNonVat": "Total Sales (Non-VAT Exempt)",
    "docRowVat": "Add: Value-Added Tax (12% VAT)",
    "docRowVatZero": "Add: Value-Added Tax (0% Non-VAT)",
    "docRowGross": "Total Invoice Amount (Gross)",
    "docRowEwt": "Less: Creditable Withholding Tax (BIR 2307 · {pct}%)",
    "docRowNet": "Net Cash Receivable",
    "docQuarterNote": "BIR Form 2307 Quarter: {quarter} · Quarterly 1601-EQ deadline: {deadline}",
    "disclaimerShort": "Local estimate for reference only (PH BIR 2025–2026: NIRC Sec. 106/108 & RR 2-98 / RR 11-2018). Not official tax, accounting, or legal advice.",
    "copied": "Summary copied to clipboard.",
    "copyFailed": "Copy failed. Please select and copy directly.",
    "sampleLoaded": "Sample Philippine invoice loaded.",
    "resetDone": "Reset to default ₱50,000 example.",
    "undo": "Undo",
    "rulesHeading": "Philippines 2025–2026 BIR Rules",
    "rulesVatNote": "Standard Philippine VAT is 12% on gross selling price or gross receipts (NIRC Sec. 106/108, modernized to Service Invoice under Ease of Paying Taxes Act RA 11976). VAT-inclusive extraction divides gross invoice by 1.12 and guarantees zero-centavo conservation (Vatable Sales + VAT = Gross Invoice).",
    "rulesEwtNote": "Expanded Withholding Tax (EWT, BIR RR 2-98 as amended by RR 11-2018) is ALWAYS computed on the VAT-exclusive base (Vatable Sales), never on the VAT-inclusive total. Common rates: 2% services/contractors (WC157/WI157), 5% rentals (WC100/WI100), 5% individual professionals with sworn declaration ≤ ₱3M (WI010), 10% professionals > ₱3M or corporations (WC010/WI011), and 1% goods suppliers (WC158/WI158).",
    "regionHeading": "Applicable Region & Disclaimer",
    "regionNotice": "Built specifically for Philippines (PH) 12% VAT invoices and BIR Form 2307 withholding checks. All calculations run 100% locally in your browser with zero uploads. For reference and estimation only — not official tax, accounting, or legal advice. Verify ATC codes and filings with BIR or your CPA.",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online."
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}

if (typeof module !== 'undefined') module.exports = { APP_LANGS, messages, matchLanguage, detectLanguage };
