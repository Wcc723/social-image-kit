# Claude Code 簡報工具鏈（deck-writer + slide-html）

用兩個 Claude Code skill，把一個「主題」變成一疊「投影片 PNG」。
deck-writer 負責內容（大綱、文案、版面類型），slide-html 負責視覺與出圖（HTML/CSS、截成固定尺寸圖檔）。中間用一個共用的 Playwright runtime 把 HTML 截成圖。

## 這是什麼

| Skill | 做什麼 | 輸入 → 輸出 |
|---|---|---|
| `deck-writer` | 規劃大綱、寫文案、標版面類型 | 主題 → Markdown |
| `slide-html` | 決定視覺、組 HTML、截圖 | Markdown → `slides.html` + PNG（@1x + @2x） |

兩個 skill 各自獨立觸發，不自動串接。中間的渲染引擎放在 `_runtime/`（Playwright + Chromium），所有 deck 共用。

## 資料夾結構

```
.claude/skills/    Claude Code 用的 skill 定義
.agents/skills/    Managed Agents 用的同款 skill
_runtime/          共用的 HTML→PNG 渲染引擎（Playwright）
examples/          範例：一份完整的 content + slides + 出圖
keynote/           你產出的 deck（不進版控）
```

## 前置設定

渲染引擎第一次要裝 Playwright 與 Chromium：

```bash
cd _runtime
npm install
```

## 使用流程

### Step 1 · deck-writer：先把內容寫出來

在 Claude Code 觸發 `/deck-writer`，給它一個主題。它會：

1. 問你受眾、核心訊息、張數
2. 跟你對齊大綱（每張標一句 takeaway 加一個版面類型）
3. 寫出每張的完整文案
4. 落地成 `keynote/{日期}-{slug}/{slug}-content-v1.md`

這一步只產內容，不出圖。寫完會停下來等你檢視或修改。

### Step 2 · slide-html：把內容變成投影片圖

內容備齊後，觸發 `/slide-html`。它會：

1. 問你比例與尺寸（16:9 1920×1080、1:1 1080×1080 …）
2. 走 frontend-design 決定字型與配色
3. 組出一份 `slides.html`
4. 用 `_runtime/render.mjs` 截成 per-slide PNG（@1x 加 @2x）

出圖落在 `keynote/{日期}-{slug}/out/`。也可以手動跑渲染：

```bash
node _runtime/render.mjs keynote/{日期}-{slug}/slides.html
```

## 範例：/goal + Auto Mode

`examples/goal-auto-mode/` 收錄一份完整範例，從 content 一路到出圖。

deck-writer 產出的內容長這樣（節錄 Slide 01）：

```markdown
## Slide 01 · Feature Opener（Hero + Statement + TOC）

**Takeaway**: 「認識 /goal」這個新指令。寫一條件，Claude 自己跑數小時不打擾你，達成才停。

### Kicker
Feature · /goal

### Hero
/goal

### Statement
設一條件。
Claude 跑到達成才停。
```

slide-html 把整份內容渲染成四張（1:1，Swiss / Brutalist 風格）：

| | |
|:---:|:---:|
| ![Slide 01](examples/goal-auto-mode/slide-01@1x.png) | ![Slide 02](examples/goal-auto-mode/slide-02@1x.png) |
| ![Slide 03](examples/goal-auto-mode/slide-03@1x.png) | ![Slide 04](examples/goal-auto-mode/slide-04@1x.png) |

對照範例目錄裡的三種產物：

- `content.md`：deck-writer 的輸出（上面那段就是節錄）
- `slides.html`：slide-html 組出的 HTML
- `slide-01@1x.png` ~ `slide-04@1x.png`：`render.mjs` 截出的圖

## 版控約定

- `keynote/` 底下是你自己的 deck 產出，已被 `.gitignore`，不會分享出去。
- `_runtime/node_modules`（含 Chromium）也不進版控，clone 後跑一次 `npm install` 即可。
- 另有一份 `.ignore`，讓 Claude Code 的 `@` 檔案選擇器略過 `node_modules`。
