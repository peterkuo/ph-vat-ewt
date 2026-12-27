# ph-vat-ewt 接手紀錄

## 基本資料與發布狀態

- **Slug / 資料夾**：`ph-vat-ewt`（`C:\projects\webApp\ph-vat-ewt`）
- **顯示名稱**：PH VAT 12% & EWT Invoice（中文：菲律賓 VAT 12% 與預扣 EWT）
- **地區分類**：**(A) 類硬法規／硬格式地區限定**，`data-region="PH"`（Philippines，BIR 2025–2026）
- **目前版本**：`v001 · Beta`（`version.js` 為 `const RELEASE = 'v001';`）
- **支援語系**：單語 `['en']`（依 R127 隱藏 `#language`，Beta 期豁免；摘除 `Beta` 轉正式版時須補齊全 18 語 UI）
- **發布狀態**：**已完成本機 `git commit`、登記 Local `catalog.mjs` 與釋放鎖；待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 R162 / R181 單線解耦）。

## 本輪驗收實證（2026-12-27）

- **建置與單檔同步**：`node tools/icons.mjs`（自訂發票線條 PNG 圖示）＋ `node tools/prepare-preview.mjs` → `Preview v001`，`offline.html` 與 `index.html` 同步且通過白名單。
- **單元與結構測試**：`node --test tools/verify.mjs` → **20/20 pass，0 skip**（涵蓋 `LAW_META`、`Date.UTC()` 跨年度與 BIR 2307 季度期限、12% VAT 正反算／Target Net 反推整數 centavos 零尾差守恆、Non-VAT 0%、18 語 `directory-names.json`、離線外連白名單、SW 隔離與孤兒控件檢核）。
- **靜態規範掃描**：`node ../webapp-kit/tools/stability-lint.mjs . --strict` → **0 error(s), 0 warn(s)**。
- **無頭瀏覽器 8 關煙霧測試**：`node ../webapp-kit/tools/stability-smoke.mjs .` → **8/8 gates PASS**（clean-load、corrupt-storage、viewports-overflow、mobile-vertical-overlap、fixed-sticky-occlusion、unreplaced-placeholders、offline-mode、rapid-clicks）。
- **獨立唯讀「評審團 2.1」最終評分**：**95 / 100（通過 90+ 精品線，0 P0 / 0 P1）**
  - 合規底線燈號全綠：`R105` Pass、`R110` Pass、`R099` Pass（4000ms Undo＋頂部安全區 Toast＋44px `#undoBtn`）、`R053` Pass、`R127` Pass、`R130` Pass。
  - 第 1 輪修繕實測（`85 → 95`）：修復 `.hero-card.desktop-hero` 被 `.card` 覆蓋導致手機 Invoice 分頁重複卡片之 P1 問題、修復 Toast 置底遮擋與 4000ms/44px Undo（P1）、收斂桌機 `1280×800` 至 `scrollHeight: 800`（`shRatio: 1.00`，零捲軸），並完成 `.preset-chip::after` 熱區無重疊微調與 `.inv-head` 網格對齊。
  - 雙端實測指標：桌機 `1280×800` `headerHeight: 44px`、`shRatio: 1.00`；手機 `390×844` `headerHeight: 44px`、Calc 分頁 `shRatio: 1.15`、Invoice 分頁 `shRatio: 1.00`、全視口零水平溢位。

## 公開清單 18 語系一句話自然簡介草稿（R040）

> 供 `GH 發布員`／`webApps` 公開清單建檔時直接取用，對應 `tools/directory-names.json`（均含 Philippines 地區說明）：

- **en**: Calculate Philippines 12% VAT (incl./excl./target net), BIR Form 2307 EWT (2%/5%/10%), and net cash receivable offline.
- **zh-TW**: 試算菲律賓 12% VAT 含稅／未稅與預扣稅 EWT（2% 服務、5% 租金與專業費、10% 專業費），即時得出實拿金額（僅適用菲律賓）。
- **zh-CN**: 计算菲律宾 12% VAT 含税/未税与预扣税 EWT（2% 服务、5% 租金与专业费、10% 专业费），即时得出实收净额（仅适用菲律宾）。
- **ja**: フィリピンの12% VAT（内税・外税・逆算）と源泉徴収税EWT（2%・5%・10%）および正味受取額をオフラインで試算（フィリピン向け）。
- **ko**: 필리핀 12% VAT(부가세 포함/별도/역산)와 원천징수세 EWT(2%·5%·10%) 및 실수령액을 오프라인으로 계산합니다(필리핀 전용).
- **es**: Calcula el IVA del 12 % en Filipinas, la retención EWT (2 %, 5 %, 10 %) del Formulario BIR 2307 y el cobro neto sin conexión.
- **pt**: Calcule o IVA de 12% nas Filipinas, a retenção EWT (2%, 5%, 10%) do Formulário BIR 2307 e o valor líquido a receber offline.
- **fr**: Calculez la TVA à 12 % aux Philippines, la retenue EWT (2 %, 5 %, 10 %) du formulaire BIR 2307 et le montant net encaissable hors ligne.
- **de**: Berechnen Sie die philippinische 12-%-MwSt., die EWT-Quellensteuer (2 %/5 %/10 %, BIR 2307) und den Nettozahlbetrag offline (nur Philippinen).
- **it**: Calcola l'IVA al 12% nelle Filippine, la ritenuta EWT (2%/5%/10%, BIR 2307) e l'importo netto incassabile offline (solo Filippine).
- **ru**: Расчёт НДС 12% на Филиппинах, удержания EWT (2%, 5%, 10%, форма BIR 2307) и чистой суммы к получению офлайн (только Филиппины).
- **tr**: Filipinler %12 KDV, BIR 2307 EWT stopajı (%2/%5/%10) ve net tahsilat tutarını çevrimdışı hesaplayın (yalnızca Filipinler).
- **ar**: احسب ضريبة القيمة المضافة 12% في الفلبين واستقطاع EWT (2% و5% و10% وفق نموذج BIR 2307) وصافي المبلغ المستلم دون اتصال.
- **hi**: फिलीपींस 12% VAT (कर सहित/रहित), BIR 2307 EWT कटौती (2%/5%/10%) और शुद्ध प्राप्य राशि की ऑफ़लाइन गणना करें।
- **bn**: ফিলিপাইনের ১২% VAT, BIR 2307 EWT উৎসে কর (২%/৫%/১০%) এবং নিট প্রাপ্য অর্থ অফলাইনে হিসাব করুন।
- **id**: Hitung PPN 12% Filipina, pajak potong EWT (2%/5%/10% BIR 2307), dan kas bersih yang diterima secara offline (khusus Filipina).
- **vi**: Tính thuế GTGT 12% Philippines, khấu trừ EWT (2%/5%/10%, mẫu BIR 2307) và số tiền thực nhận ngoại tuyến (chỉ dùng tại Philippines).
- **th**: คำนวณ VAT 12% ฟิลิปปินส์ ภาษีหัก ณ ที่จ่าย EWT (2%/5%/10% แบบ BIR 2307) และยอดเงินรับสุทธิแบบออฟไลน์ (เฉพาะฟิลิปปินส์)

## 後續待辦

- 由 **GH 發布員**單線執行 GitHub 建倉、推送 `main`、啟用 Pages、檢查線上 `v001` 與投遞 `directory-queue`。
- 未來摘除 `Beta` 轉正式版前，補齊全 18 語系 UI 並通過黑盒假人驗貨（`PERSONA-QA.md`）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T14:51:50.831Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ph-vat-ewt（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ph-vat-ewt/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ph-vat-ewt --sync --queue` 投遞至 `webApps` 待合批收錄。
