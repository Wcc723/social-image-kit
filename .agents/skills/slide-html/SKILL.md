---
name: slide-html
description: 把 deck-writer 產出的 Markdown 內容渲染為一份 slides.html，再透過本專案 _runtime/ 的 Playwright 截成固定尺寸 PNG（@1x + @2x）。負責規格（比例）、美學決策（CSS / web fonts，必走 frontend-design）、HTML 組裝與輸出落地。**簡報內容（大綱、文案、Layout 結構）由 deck-writer skill 或使用者提供，本 skill 不生成、不規劃內容。** 當使用者要求把已準備好的內容渲染成 PNG、做 IG 輪播圖、產出固定尺寸圖檔時觸發。
---

# Slide-HTML — HTML/CSS 渲染引擎

把已備齊的投影片內容（deck-writer 的 Markdown 或使用者提供）渲染為 `slides.html`，再用 Playwright 截成 per-slide PNG。
本 skill 只負責三件事：**規格 · 美學 · HTML/PNG 產出流程**。**不生成、不規劃內容**（那是 deck-writer 的事）。

---

## 與 keynote skill 的關係

兩條平行的渲染路徑，**共用 deck-writer 的內容輸入**：

| 維度 | keynote skill | slide-html skill（本 skill） |
|---|---|---|
| 渲染引擎 | Pencil CLI | Playwright (Chromium) |
| 輸出格式 | `.pen` 檔（＋可選 PDF） | `slides.html` ＋ per-slide PNG（@1x + @2x） |
| 美學決策 | Pencil style archetype | 自定 HTML/CSS（frontend-design 主導） |
| 表格 / chart / mermaid | 手工拼裝 | 原生 `<table>` / SVG / 預渲 mermaid |
| 後續編輯 | Pencil app 視覺拖拉 | 改 HTML/CSS（程式碼） |
| 適合 | 視覺探索、保留可編輯 canvas | 最終交付 image、IG 輪播、固定尺寸 |
| CJK 字型 | Pencil 內建有限 | 完整支援（Google Fonts / Noto） |

選擇原則：**最終要 image / PNG / 固定尺寸 → 走 slide-html**；要繼續視覺微調 / 編輯 → 走 keynote。

---

## 觸發

- 「把這份 Markdown 做成 PNG 輪播」「IG 輪播圖」「固定尺寸投影片」
- 「用 HTML 做投影片」「不要用 Pencil，改 HTML」
- 「截圖成 1024×1024」之類的具體尺寸需求
- 使用者已提供 / 已用 deck-writer 產出 Markdown，要進一步輸出 image

**前提**：每張投影片的文案與結構已備齊（Markdown 或對話 context）。若沒有 → 先呼叫 deck-writer，再回到本 skill。

---

## Phase 0 — Runtime 確認

確認本專案的 Playwright runtime 已就緒：

```bash
test -d <repo>/_runtime/node_modules && echo "ready" || echo "needs npm install"
```

- 若 `ready` → 直接進 Phase 1
- 若 `needs npm install` → 提示使用者：
  ```bash
  cd <repo>/_runtime && npm install
  ```
  並停下流程，等使用者確認後再繼續。**不要自動 npm install**（耗時、可能要密碼／網路設定）。

---

## Phase 1 — 規格確認（一題即可）

在對話中問**唯一一題**（**必問**）：

**Q：投影片比例與尺寸？**
- **16:9 — 1920×1080**（投影機、會議、預設）
- **4:3 — 1024×768**（老式投影機、內部報告）
- **1:1 — 1080×1080**（IG 輪播、產品輪播、社群分享）
- **1:1 — 1024×1024**（精簡 IG / OG 圖、平台縮圖）
- **自訂** — 使用者輸入

### 字級紅線（與 keynote skill 同步）

| 角色 | 最小字級（以 1080×1080 為基準） |
|---|---|
| Cover title | ≥ 56 px（推薦 84–110） |
| Section title | ≥ 40 px（推薦 56–72） |
| Body / 列點 | ≥ 28 px（推薦 28–36） |
| KPI / 大數字 | 64–200 px |
| Caption / 標籤 | ≥ 22 px |
| 邊距 | ≥ canvas 短邊的 **5%**（1080 → ≥ 54 px，推薦 ≥ 80） |

其他比例按比例縮放。

---

## Phase 2 — 美學方向決策（必走 frontend-design）

**永遠先套用 `frontend-design` skill 的 Design Thinking 框架，才能決定 CSS 與字型。**
直接套 Tailwind default 或挑「常見 deck 範本」會產出「平庸的 AI 美學」，這是規則。

### 預設規範（除非使用者明確要求暗色或反差主題）

- **亮色系優先**：背景以亮底為主（米白／象牙／淺暖／淺冷／淺中性）。暗色系僅在使用者明確要求時用。
- **frontend-design 不可跳過**：Phase 2 開頭必須套用四問。沒有四問答案 = Phase 2 未完成。

### Step 2-1：套用 Design Thinking 四問

回答四個問題（寫進回報訊息中）：

- **Purpose** — 視覺需要服務什麼場景？（IG 輪播 / 紙本列印 / OG 縮圖 / 投影…）
- **Tone** — 挑一個極端方向（不要中庸）：brutally minimal / maximalist chaos / retro-futuristic / editorial magazine / industrial schematic / luxury refined / playful toy-like / art deco geometric / risograph print / swiss design / 80s anime ……
- **Constraints** — Phase 1 結果（尺寸）／語言／可讀性紅線（字級表）。
- **Differentiation** — 「翻完之後觀者會記得什麼？」一句話寫出**不可遺忘的單一視覺差異點**。

### Step 2-2：把結論映射成 CSS / Web fonts

從四問結論決定：

| Tone 方向 | 字型組合（範例） | 配色 token | 視覺手法 |
|---|---|---|---|
| 工業藍圖 | display: Newsreader 或 Anton；body: IBM Plex Mono | 米白底 + amber + oxblood | grid 細線、尺寸標註、剖視圖 |
| Editorial magazine | display: Playfair Display；body: Source Han Serif TC | 象牙底 + rust | 版心線、頁碼、章節編號 |
| Brutalist | display: Anton；body: Funnel Sans | 純白底 + 純黑 + 一個強烈 accent | 超大字、不對稱、無修飾 |
| Risograph print | display: Newsreader；body: Funnel Sans | 米白底 + 兩色 risograph（如 fluorescent pink + teal） | 印刷感 grain、半色調 |
| Swiss design | display: Inter Display / Funnel Sans；body: Funnel Sans | 純白底 + 一個 hue | grid 嚴格、超大字級、留白多 |
| Playful | display: Recoleta / Caveat；body: Geist | 暖底 + 三色 candy | 大圓角、自由排版 |
| Retro terminal | display: Geist Mono；body: Geist Mono | 米白底 + green | mono 全程、ASCII 風 |

**字型選擇**（必守）：
- **CJK 字型必須完整支援**：用 Noto Sans TC / Noto Serif TC / Source Han Sans TC / Source Han Serif TC 等
- **禁用**：Inter / Roboto / Arial / Helvetica / 任何 system font 當 body（frontend-design 明文反對）
- **顯示字（display）與內文字（body）必須對比**：serif × sans、display × mono、condensed × humanist 等
- 中英文字型可不同（CSS `font-family` 用 fallback：`'Display Latin', 'Display CJK', serif`）

### Step 2-3：明確避開 AI-slop

寫 HTML/CSS 時必須**明文禁用**：

- 紫色漸層配白底（最爛俗的 AI default）
- 規矩的對稱卡片 + 置中標題 + 三欄圖示——沒有 POV 的範本感
- 無意義的玻璃 morphism、漸層邊框、彩虹 accent
- emoji 當裝飾（除非該頁訊息就是 emoji）

### Step 2-4：徵詢同意

回報訊息應包含：

1. Design Thinking 四問的答案（每題 1 句）
2. 最終決定：display font + body font + 主配色 + 一個 differentiation 視覺手法
3. 1 句話 elevator pitch：「視覺會像 ___（具體可想像的 reference，例：The Pudding × WIRED）」

**使用者同意才進 Phase 3。未同意不進 Phase 3。**

---

## Phase 3 — 組 HTML 並渲染

### 路徑與目錄

1. 取得當天日期：`date +%Y-%m-%d`
2. 取得 slug（從 .md 檔名 / 對話 context 推；不確定時跟使用者快速對齊）
3. 若 deck 目錄已存在（與 deck-writer 共用） → 直接寫進去
4. 若不存在 → 建立：
   ```bash
   mkdir -p <repo>/keynote/{YYYY-MM-DD}-{slug}
   ```

### HTML 組裝

寫一份 `<repo>/keynote/{date}-{slug}/slides.html`，結構：

```html
<!doctype html>
<html lang="zh-Hant">
  <head>
    <meta charset="utf-8" />
    <!-- web fonts 從 Phase 2 -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=<...>&display=swap" />
    <style>
      :root {
        --slide-w: <Phase 1>px;
        --slide-h: <Phase 1>px;
        --surface: <亮底色>;
        --ink: <主文字色>;
        --accent: <重點色>;
        --display-font: '<display>', '<CJK display>', serif;
        --body-font: '<body>', '<CJK body>', sans-serif;
      }
      * { box-sizing: border-box; }
      html, body { margin: 0; padding: 0; background: #1a1a1a; }
      .slide {
        width: var(--slide-w);
        height: var(--slide-h);
        margin: 24px auto;
        padding: 80px;
        background: var(--surface);
        color: var(--ink);
        font-family: var(--body-font);
        display: flex; flex-direction: column;
        overflow: hidden;
        position: relative;
      }
      .slide h1, .slide h2 { font-family: var(--display-font); margin: 0; }
      /* …每個 Layout 的 class …  */
    </style>
  </head>
  <body>
    <!-- 一張一個 section，按 Markdown 順序 -->
    <section class="slide">…</section>
    <section class="slide">…</section>
  </body>
</html>
```

**強制規範**：
- 每張 `<section class="slide">`，class 一致（render.mjs 依此抓取）
- `.slide` 必須有**明確 px width / height**（不是 `100vw` / `100vh`）
- 字級紅線寫進 CSS variables
- 邊距預設 ≥ 5%（1080 → ≥ 54 px，建議 80）
- 使用 web fonts 透過 `<link>` 或 `@import` 引入（不要本地 .ttf）

**Mermaid 處理**：若 Markdown 內有 mermaid block：
- 使用 `@mermaid-js/mermaid-cli`（mmdc）預先 build：`mmdc -i diagram.mmd -o diagram.svg`
- 把產生的 SVG inline 嵌入 HTML
- **不要**用 runtime mermaid.js（會被 Playwright 截到「載入中」狀態）

**Chart 處理**：
- 簡單長條圖／圓環：手寫 SVG（推薦）
- 進階：D3 inline build 出 SVG（不靠 JS runtime）
- **不要**用 Chart.js / Recharts 等 runtime canvas（顏色／字型不穩定）

### 截圖

```bash
node <repo>/_runtime/render.mjs <repo>/keynote/{date}-{slug}/slides.html
```

用 Codex 的 shell 執行並保留可輪詢的 session（10+ 張可能需要 10–30 秒）；最終回覆前必須確認命令已完成。

### 寫盤確認

render.mjs 完成時會輸出：
```
[1x] N slides · canvas WxH · output WxH
  ✓ slide-01@1x.png
  ...
[2x] N slides ...
Done. M PNGs in <outDir>
```

驗證輸出目錄：`ls -la <repo>/keynote/{date}-{slug}/out/`
若檔案數 ≠ N × len(scales) → 失敗，**不可回報成功**。

---

## Phase 4 — 視覺驗證與回報

讀以下幾張 PNG 視覺檢查（用 Codex 的影像檢視工具開圖）：

1. 第一張（首張規則：必須有具體價值）
2. 中段資訊密度最高的一張
3. 最後一張（收尾）

檢查項：
- 尺寸是否符合 Phase 1 指定
- 字級是否清楚可讀（標題明顯大於內文）
- 留白是否合理、無壅擠
- CJK 字型是否正確套用（非系統 fallback）
- accent 是否克制（每張最多 2 個元素）

回報訊息應含：
- HTML 路徑
- PNG 輸出目錄 + 張數（含 1x / 2x）
- Style 摘要：display font + body font + 主色 + differentiation 手法
- 自檢觀察（哪些張可能需要迭代）

**不評論內容文案**——文案問題回給 deck-writer / 使用者。

---

## 迭代修改

當使用者要求修改：

1. 在該主題資料夾找到目前最高版本號 N（從 `slides-vN.html` 推；首次無版號）。
2. 複製 `slides.html` → `slides-v(N+1).html`，在新版上修改。
3. 同樣跑 render.mjs，輸出到 `out-v(N+1)/`（或在 PREFIX 加版號）。
4. 原檔保留作對照。

升版觸發：
- 換 style / 改字型 / 改配色 → **必升版**
- 微調 CSS / 改 padding → **仍升版**（保險，但訊息中註明為「小修」）

**永遠不修改既有版本檔案。**

---

## Hard Rules（不可違反）

1. **本 skill 不負責內容**：文案、結構來自 deck-writer 的 .md 或使用者；不擅自改寫。
2. **不自動 npm install**：runtime 缺套件時提示使用者，不自動執行。
3. **Phase 1（比例）必問**——不擅自選。
4. **Phase 2 必走 frontend-design Design Thinking 四問**——禁止跳過直接挑 CSS。回報訊息必須含 Purpose / Tone / Constraints / Differentiation 四問答案。
5. **預設亮色系**——背景以亮底為主。暗色系僅在使用者明確要求時用。
6. **禁用 AI-slop**：body 字體永遠不是 Inter / Roboto / Arial / system font；不用紫漸層配白底；不出規矩到無 POV 的對稱版面。
7. **CJK 字型必須完整支援**：所有中文都要落在 Noto Sans TC / Noto Serif TC / Source Han Sans TC / Source Han Serif TC 等支援字型上。
8. **每張 `<section class="slide">`**：class 名固定，render.mjs 依此抓取。
9. **`.slide` 必須有明確 px 尺寸**（不是 vw / vh / %）。
10. **Mermaid 預渲 SVG**：不靠 runtime mermaid.js。
11. **Chart 用 inline SVG**：不靠 runtime canvas chart library。
12. **不修改 `_runtime/render.mjs`**：要改去動 runtime 本身，不要在 deck 內 fork。
13. **render.mjs 長任務需可輪詢**：多張會跑數十秒，保留 shell session 並檢查直到完成；最終回覆前不可留下必要任務仍在執行。
14. **檔案不存在 = 失敗**：渲染回報成功但 out/ 沒檔案，當失敗處理。
15. **字級從不縮小**——撐不下就分頁或刪減（在 HTML 結構面解決，不靠 CSS 縮字）。

---

## 失敗處理

- `_runtime/node_modules` 不存在 → 提示使用者 setup，停下。
- Playwright 啟動失敗（沒下載 Chromium）→ 提示使用者跑 `cd _runtime && npx playwright install chromium`。
- HTML 內找不到 `.slide` → 回報 HTML 結構錯誤，請修。
- PNG 比預期尺寸不對 → 第一張 `.slide` 的 CSS width/height 量錯，檢查 HTML 樣式。
- CJK 變方框 → 字型未涵蓋中文，回 Phase 2 換字型組合。
- 使用者拒絕 Phase 2 美學方向 → 回 Phase 2 重做，**不進 Phase 3**。

---

## 快速摘要（給未來的我）

```
觸發
 → Phase 0 確認 _runtime/node_modules 存在
 → Phase 1 問比例與尺寸（與 keynote skill 對齊）
 → Phase 2 frontend-design 四問 → CSS / web fonts，徵詢同意
 → Phase 3 組 slides.html → node render.mjs（背景跑） → out/*.png
 → Phase 4 抽檢 3 張 + 回報

迭代：複製 slides-v(N+1).html，永不覆寫
```
