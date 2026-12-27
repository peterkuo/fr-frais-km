# fr-frais-km 專案交接

> **發布狀態：待 GH 發布員統一建倉發布**（本機已完成 `v001 · Beta` 實作、自動化驗收、Local 清單登記與本機 Git 提交；依批次產線原則，尚未建立遠端或推送 GitHub Pages）。

## 發布與地區規格摘要（供 GH 發布員與 webApps 目錄使用）

- **專案資料夾 / Slug**：`fr-frais-km`
- **目標遠端儲存庫**：`peterkuo/fr-frais-km`（公開儲存庫，GitHub Pages 部署分支 `main` 根目錄）
- **正式網址目標**：`https://peterkuo.github.io/fr-frais-km/`
- **版本標記**：`v001 · Beta`（`version.js` 為 `const RELEASE = 'v001';`，頁首顯示 `v001`、`Beta` 徽章與 `by TaiOne`）
- **地區分類（ISO 3166-1 alpha-2）**：`data-region="FR"` — 依 `webapp-kit/languages.md` 屬 **(A) 硬法規／硬格式地區限定 App**，僅適用法國個人所得稅申報規則。
- **介面語系設定**：依 **(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款**，產品內文 UI 僅提供目標國母語（`fr`）與英文（`en`），其餘語系安全回退至 `en`（`fr-*` 回退至 `fr`）。
- **公開目錄 18 語系名稱**：`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並附註法國適用地區（通過 `validateDirectoryNames` 驗證）。

## 目標與使用情境

- **核心功能（80/20 MVP）**：協助法國受薪階級（salariés）比較「**Frais réels（Barème Kilométrique 依車輛 fiscale CV 級距 + 純電動車 +20% 加成 + 其他可扣抵實報費用）**」與「**自動 10% 扣抵（Abattement forfaitaire de 10 %，2025 所得／2026 申報年度下限 509 €、上限 14 555 €）**」，即時呈現較有利的扣抵方案與差額。
- **目標裝置**：全裝置通用（手機單手優先設計，所有互動按鈕與輸入區 `≥ 44px`，桌機採左右兩欄＋右側結果卡 `sticky`）。
- **核心設計與隱私**：
  - 預設「每日通勤模式」（單程 km × 2 × 年出勤天數，內建 40 km 單程上限開關與超距法規提醒）與「年度總里程模式」雙切換。
  - 100% 本機計算與 `localStorage` 儲存（`fr-frais-km.state.v1`、`fr-frais-km.language`），零上傳、無外部 CDN。
  - 結果區與「？」說明頁清楚標示「僅供本機試算參考，非正式法律／稅務意見」及所依據法規與年度常數來源（CGI / Arrêté du 27 mars 2023 / `impots.gouv.fr`）。
  - 分享功能僅複製文字比較摘要與乾淨首頁連結，絕不把個人年薪資寫入分享網址。

## 檔案分工與離線機制

- `index.html` / `style.css` / `app.js` / `calc.js` / `locales.js`：主程式與純邏輯、法英雙語字典、無印極簡樣式。
- `version.js` / `versions.js` / `history/index.json`：版本檔（`v001`）與按需歷史清單（首版為 `[]`）。
- `sw.js` / `site.js` / `download.js`：離線雙快取隔離（瀏覽器自動查版 vs 安裝版手動更新）、GoatCounter 正式站線上瀏覽計數（`/fr-frais-km/`）、單檔下載與 `Ctrl+S` / `⌘S`。
- `offline.html`：由 `tools/offline.mjs` / `tools/prepare-preview.mjs` 產製的純靜態可帶走單檔（已內聯 `calc.js`、`locales.js`、`app.js` 與 `LICENSE`，保留 `#feedback` 白名單連結）。
- `icons/app-{180,192,512}.png`：由 `tools/icons.mjs` 繪製的雙比較長條幾何圖示。

## 施工前查核與測試驗收紀錄（2026-12-26）

- 已查核規範：`webApp/AGENTS.md`、`webapp-kit/AGENTS.md`、`languages.md`、`publishing.md`、`docs/TASTE.md`。
- `node tools/prepare-preview.mjs` → `Preview v001`（PASS）
- `node --test tools/verify.mjs` → **20/20 PASS**（含公式計算邊界、2 語系回退、離線單檔、`sw.js` 資源清單、GoatCounter 隔離、18 語目錄名稱、`index.html` 控件綁定檢查）
- `node ..\webapp-kit\tools\stability-lint.mjs fr-frais-km --strict` → **0 errors, 0 warnings PASS**
- `node ..\webapp-kit\tools\stability-smoke.mjs fr-frais-km` → **5/5 gates PASS**（clean-load、corrupt-storage、viewports-overflow `1280x800` / `390x844` / `844x390`、offline-mode、rapid-clicks）
- 無頭 Edge CDP 互動與幾何驗證（`desktop 1280x800` + `mobile 390x844` `elementFromPoint` Hit-Test 與 `≥ 44px` 觸控檢查、7 CV + EV + 40 km 警示、Reset → Undo、Help 切換 `fr`/`en`、`localStorage` 重載還原、`file://offline.html` 互動）→ **PASS（0 errors / 0 overflow / 0 occluded）**
- `node ..\webapp-kit\tools\knowledge-check.mjs fr-frais-km` → **PASS**（1 app, 0 errors, 0 warnings）

## 本機測試清單與 Git 狀態

- 已執行 `node ..\webapp-kit\tools\catalog.mjs --add fr-frais-km` 登記至共用 `webApps.html` 本機測試清單。
- 本機 `main` 分支已完成初始 `v001 · Beta` 提交，工作區乾淨，專案鎖已釋放。

## 已知限制與下一步

- **待實機人工目視**：iOS Safari / Android Chrome 加入主畫面實機安裝與頂端安全區留白待發版後抽測。
- **後續轉正（移除 Beta）前**：依 `webapp-kit/languages.md` 與 `PERSONA-QA.md`，若決定轉為正式版，需補齊 18 語系 UI 翻譯、更新 `tools/verify.mjs` 並通過 5 角色黑盒假人驗貨。
- **GH 發布員接手動作**：建立公開倉 `peterkuo/fr-frais-km` → 推送 `main` 並啟用 GitHub Pages → 線上驗收 `https://peterkuo.github.io/fr-frais-km/` → 投遞 `webApps` 公開目錄並標記 `data-region="FR"` 與 `Beta` 標籤。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T10:54:31.193Z
- **GitHub 儲存庫**：https://github.com/peterkuo/fr-frais-km（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/fr-frais-km/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs fr-frais-km --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
