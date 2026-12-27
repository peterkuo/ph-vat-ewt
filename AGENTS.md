# ph-vat-ewt 專案規則

此為獨立的 GitHub Pages Web App（`(A)` 類硬法規／硬格式地區限定 App，`data-region="PH"`，Philippines）。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 領域分類與合規重點

- **類別與地區代碼**：**(A) 類硬法規地區限定**，適用地區代碼 **`PH`（Philippines）**，依菲律賓國稅局（BIR）NIRC Sec. 106/108、EOPT Act（RA 11976）與 RR 2-98／RR 11-2018 預扣稅規定設計。
- **語系規則（R127）**：目前為 **`v001 · Beta`**，採單語 **`['en']`**（`APP_LANGS = ['en']`），強制隱藏 `#language` 選單（`<header>` 與「？」內皆不顯示），維持手機頂列單行 `≤ 56px`。摘除 `Beta` 轉正式版前必補齊全 18 語系 UI。
- **法規常數與免責（R130）**：`calc.js` 導出 `LAW_META`（`region: 'PH'`、`taxYear: '2025-2026'`、`reviewDue: '2026-12-31'` 等）；過期時顯示 `#lawExpiryBanner` 低調黃條但保持開放試算。結果區緊鄰處與「？」內皆備齊免責三要素。
- **雙導流與分享（R110 / R053）**：`#moreApps`（`https://peterkuo.github.io/webApps/`）只放「？」底部；本 App 屬個人／商業試算工具，依 R053 將 `#share` 放「？」頂端。
- **整數與時間安全（R132）**：金額一律以整數分（centavos）運算確保 `vatableSalesCents + vatCents === grossInvoiceCents` 與 `grossInvoiceCents - ewtCents === netCashCents` 零尾差守恆；`reviewDue` 與 BIR 2307 季度／期限採 `Date.UTC()`。

## 施工與驗證指令

- 修改後依序執行：
  1. `node tools/prepare-preview.mjs`
  2. `node --test tools/verify.mjs`
  3. `node ../webapp-kit/tools/stability-lint.mjs . --strict`
  4. `node ../webapp-kit/tools/stability-smoke.mjs .`
- 公開清單 `tools/directory-names.json` 必須維持 18 語系完整在地名稱並註明適用地區（Philippines）。
