# fr-frais-km 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `fr-frais-km` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 讓法國受薪階級（salariés）在報稅時一秒直覺比較「Barème Kilométrique（依車輛 CV 與純電 +20% 加成）＋實際通勤費」與「自動 10% 扣抵（含 509 € 下限與 14 555 € 上限）」，立即知道哪個選項省更多稅且完全本機離線計算、零隱私上傳。

### 🏛️ 不可動憲法原則
- **類別與地區鎖定**：本專案為 **(A) 硬法規／硬格式地區限定 App**，地區代碼 `FR`（`data-region="FR"`）。
- **語系豁免條款**：產品 UI 僅做目標國母語（`fr`）＋英文（`en`），其餘語系自動回退至 `en`；公開目錄 `tools/directory-names.json` 維持完整 18 語系名稱並註明適用法國。
- **隱私底線**：薪資與里程僅存本機 `localStorage`，分享功能只複製文字摘要與乾淨首頁連結，絕不把個人薪資寫進分享 URL 或統計請求。
- **法規免責與來源標示**：結果區與「？」說明頁必清楚標示「僅供本機試算參考，非正式法律／稅務意見」及所依據法國官方常數來源（`impots.gouv.fr` / `service-public.fr`）。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-26`：「Compares French Barème Kilométrique (by fiscal CV + 20% EV bonus) against the automatic 10% deduction to pick the bigger tax saving.」
- `2026-12-26`：「依 webapp-kit/languages.md『(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款』，產品內文 UI 只做目標國母語（`fr`）＋英文（`en`），其餘語系安全回退至 `en` 或 `fr`。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜**法國 2025 所得／2026 申報年度常數**：汽車里程級距（Arrêté du 27 mars 2023）未調漲仍沿用 3 CV 以下至 7 CV 以上三段公式（純電動車 +20%）；自動 10% 扣抵 2025 所得（2026 申報）下限 **509 €**（若申報薪資低於 509 € 則以薪資為上限）、上限 **14 555 €**；通勤單程一般上限 **40 km**（超距需稅務正當理由）。未來年度若法國財政法調升 509 € / 14 555 € 或里程係數，僅須更新 `calc.js` 常數與說明文案。
- `2026-12-26`｜**語系與驗證腳本調適**：`fr-frais-km` 的 `tools/verify.mjs` 已依 `(A)` 類規則改為驗證 `fr` + `en` 兩語系完整性與 `en` 安全回退，同時保留 `directory-names.json` 的 18 語系驗證；若日後轉正改版要擴充至全 18 語系 UI，需同步更新 `locales.js` 與 `tools/verify.mjs`。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-26`｜**雙模式里程輸入（每日通勤 vs 年度總里程）**：多數法國上班族記單程距離與年出勤天數比記總里程容易，預設「Trajet quotidien（25 km × 2 × 215 j = 10 750 km）」並內建 40 km 法規上限切換與提示，切換至「Total annuel」時自動帶入已算里程。
- `2026-12-26`｜**純邏輯抽離至 `calc.js`**：計算與法規常數獨立於 `calc.js`，同時供瀏覽器、離線單檔 `offline.mjs` 內聯與 Node.js `verify.mjs` 單元測試共用，且已列入 `sw.js` 預快取清單。
- `2027-01-01`｜**同位取代為 `calculator-kit` v1.1.0 / UI v1.2.0**：`calc.js` 改為 `CalculatorKit` + `CalculatorDescriptor` 的精簡轉接層（單一資料源零重複費率表），保留所有既有匯出並補上 `LAW_META`、`checkReviewDueStatus`（`Europe/Paris` 時區 `reviewDue: 2027-03-01` 警示黃條）與 `evaluateDescriptor`。所有稅務算式以 `BigInt` 精確縮放整數運算，修復 2 筆舊版 IEEE-754 浮點誤差（`4 182,50 €` 與 `26 606,50 €` HALF_UP），並以 `createRevisionSafeStorage` 實現 `fr-frais-km.state.v1` ↔ `v2` 非破壞雙向鏡像遷移與跨分頁衝突防護。

### 踩坑與解法（防重踩）
- `2026-12-26`｜**`#toast` 含 Undo 按鈕不可直接覆寫 `toast.textContent`**：將訊息文字獨立放在 `<span id="toastText">` 內更新，避免覆蓋 `<button id="undoReset">`，並以 `popover="manual"` 確保在 `<dialog>` 開啟時仍居頂層不被遮擋（R098）。
- `2027-01-01`｜**`batch-regression.mjs` 的 `case 'comparison'` 假設 `Math.min(...totals)`**：在 `compare.benefit`（最大化扣抵）情境下，`r230Probes.comparisons` 改用 `compare.cost` 比較兩方案之淨應稅薪資基準（`max(0, salary - deduction)`）即可同時對齊法國稅法意義與 R230 探針（已免詢問提案 `audit.mjs submit` 建議共用層補支援 `maxBenefit`）。
- `2027-01-01`｜**`CalculatorDescriptor` 之 `money`/`decimal` 欄位 `min`/`max` 以最小單位（cents / ×100）儲存、`default` 以主單位儲存；且 `engine.evaluate` 輸出欄位可能因分支來源為 `BigInt` 或數字字串**：在 `calc.js` 轉接層做 `BigInt(...)` 顯式轉換避免混算報錯。
- `2027-01-01`｜**`fr-frais-km` `5 CV` 於 `5 000 km` 法規公式連續（皆 `3 180,00 €`）**：突變測試檢查 `upperInclusive` 端點時應改測具段差的 `6 CV`（`3 325 €` vs `3 327 €`）。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-26`｜**不把薪資編碼進分享 URL**：個人年薪屬於敏感個資，分享按鈕僅輸出可讀比較摘要與乾淨首頁網址，不把薪資塞入 `#` 參數。
- `2026-12-26`｜**不放重型機車／輕型機車（moto / cyclomoteur）級距進主畫面**：依 80/20 原則主畫面專注於多數通勤族使用的汽車級距（3–7 CV），避免選單臃腫；若有需要可於後續版本評估。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
