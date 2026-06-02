---
deck: Claude Code /goal + Auto Mode 完成長任務
audience: 技術社群／開發者分享
takeaway: 認識 /goal，搭配 Auto Mode 整夜跑長任務
slide_count: 4
created: 2026-05-18
language: zh-TW
style: Swiss / Brutalist
render: slides.html
---

# Claude Code /goal + Auto Mode 完成長任務

> 本檔由 deck-writer skill 產生（Swiss / Brutalist 版型）。
> 視覺渲染走 /slide-html，對應同目錄的 slides.html 與 slide-NN@Sx.png。

---

## Slide 01 · Feature Opener（Hero + Statement + TOC）

**Takeaway**: 「認識 /goal」這個新指令。寫一條件，Claude 自己跑數小時不打擾你，達成才停。
**Strong element**: Hero typography + Manifesto statement + Section preview
**Layout note**: 非標準 L01–L20 範疇，屬「Feature opener」：上方巨大 hero 字、中間宣言句、下方粗黑線 + 版本 + 章節預告。仍守首張規則（不是傳統封面、本身就有具體價值與後續預告）。

### Kicker
Feature · /goal

### Hero
/goal

### Statement
設一條件。
Claude 跑到達成才停。

### Meta
Claude Code 2.1.139 · 2026.05.12

### Section preview（TOC，預告後續會講的事）
- 02 — 寫條件
- 03 — vs Plan Mode
- 04 — + Auto Mode

---

## Slide 02 · L19 · 條列 + 程式碼（Cookbook）

**Takeaway**: 條件要寫得「光看 Claude 的輸出就能判斷達成沒」，他才跑得動。
**Strong element**: Code + 4-item grid

### Kicker
Cookbook

### Title
寫一個跑得動的 /goal

### Subtitle
條件要寫得，光看 Claude 的輸出就能判斷達成沒

### Code
```
/goal test/auth 全過，npm run lint 乾淨，不要改其他測試檔
```

### Items（4 件事，2×2 grid 排列）
- **01 看得見的標準** — 測試全過、build exit 0、清單清空都算
- **02 怎麼證明** — 「npm test 不出錯」「git status 乾淨」
- **03 什麼不能動** — 「不要動到其他測試檔」
- **04 想限時跑** — 加一句「最多跑 20 輪」也可以

---

## Slide 03 · L08 · 兩兩對比 + 翻譯範例（vs Plan Mode）

**Takeaway**: Plan 答「怎麼做」，/goal 答「怎麼算做完」。寫 /goal 條件時要把業務目標翻成可驗證訊號。
**Strong element**: HOW vs DONE bold typography + Comparison + Translation block

### Kicker
vs Plan Mode

### Title
How vs Done

### Subtitle
Plan 答「怎麼做」，/goal 答「怎麼算做完」。兩個是接力，不是二選一。

### Left · 動工前
**Plan Mode**
- 只讀，不改檔案
- 邊探索邊寫計畫
- 等你核可才動工
- 陌生 codebase、想清楚再做

### Right · 動工中
**/goal**
- 直接動工
- 沒有討論環節
- 跑到條件成立才停
- 題目清楚、終點可驗證

### Translation block（業務目標 → /goal 條件）

| 角色 | 內容 |
|---|---|
| 業務目標 | 「讓用戶從加入購物車到付款完成」 |
| ↓ 翻成 Claude 看得到的證據 ↓ | |
| /goal 條件 | `e2e/checkout 全過 · payment integration 通過 · lint 乾淨` |

### Note
業務目標放心裡，下指令時要拆成可驗證的訊號。

---

## Slide 04 · L07 · 三柱比較 + CTA（+ Auto Mode）

**Takeaway**: Auto Mode 管「每個工具不用按 yes」，/goal 管「每一輪不用送下一句」。兩個是不同層級的「不打擾」，一起開才能整夜無人值守。
**Strong element**: A + G formula headline + 3-column comparison + CTA bar

### Kicker
+ Auto Mode

### Formula headline
A + G

### Subtitle
兩個是不同層級的「不打擾」，疊起來才能整夜跑

### Column A · 只開 Auto Mode
**工具不問，自己停**
- 每個工具呼叫自動放行
- Claude 判斷做完就停
- 不會跨輪繼續

### Column G · 只開 /goal
**跑到底，但卡審批**
- 跑到條件成立才停
- 每個工具呼叫仍會問你
- 沒辦法放著走

### Column A + G · 兩個一起（反白強調欄）
**整夜無人值守**
- 工具自動 + 輪次自動
- 條件達成才停
- 可以關電腦走人

### CTA
**Setup** — 升級 Claude Code 2.1.139；Auto Mode 在 Max / Team / Enterprise / API 可開。Pro 還沒有。
