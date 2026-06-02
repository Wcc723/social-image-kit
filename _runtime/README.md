# _runtime/

本目錄提供 HTML → PNG 的渲染 runtime，供本專案所有 deck 共用。

## Setup（一次性）

```bash
cd _runtime
npm install            # 安裝 playwright + 下載 Chromium
```

安裝包含 `playwright` 套件與 Chromium binary，共約 250 MB。

## 用法

```bash
# 預設輸出 1x + 2x，到 <html 同目錄>/out/
node render.mjs ../keynote/2026-05-09-test-harness-engineering/slides.html

# 自訂輸出目錄
node render.mjs ../keynote/some-deck/slides.html ../keynote/some-deck/png-out

# 只出 2x
SCALES=2 node render.mjs ../keynote/some-deck/slides.html

# 自訂檔名
PREFIX=ig FORMAT='{prefix}_{num}@{scale}x.png' node render.mjs ../keynote/some-deck/slides.html
```

## HTML 規格

`render.mjs` 對 HTML 的要求：

1. 每張投影片是一個頂層 `<section class="slide">`
2. `.slide` 在 CSS 中**有明確的 width / height**（render.mjs 量第一張的 bounding box 來決定 viewport）
3. 使用的 web fonts 在 `<head>` 內以 `<link>` 或 `@import` 引入
4. Mermaid 等動態內容**預先在 build time 轉成 SVG**內嵌；不要靠 runtime mermaid.js

範例 HTML 骨架：

```html
<!doctype html>
<html lang="zh-Hant">
  <head>
    <meta charset="utf-8" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700&display=swap" />
    <style>
      :root { --slide-w: 1080px; --slide-h: 1080px; }
      body { margin: 0; background: #1a1a1a; }
      .slide {
        width: var(--slide-w);
        height: var(--slide-h);
        margin: 24px auto;
        background: #f3ebe2;
        display: flex; flex-direction: column;
        padding: 100px;
        box-sizing: border-box;
        font-family: 'Noto Sans TC', sans-serif;
      }
    </style>
  </head>
  <body>
    <section class="slide">...</section>
    <section class="slide">...</section>
  </body>
</html>
```

## 輸出檔名規則

預設 `slide-NN@Sx.png`：

```
out/
├── slide-01@1x.png   1080×1080
├── slide-01@2x.png   2160×2160
├── slide-02@1x.png
├── slide-02@2x.png
└── ...
```

## 升級 Playwright

只需改 `package.json` 中的版本：

```bash
cd _runtime
npm install playwright@latest
```

所有 deck 自動套用新版本。

## 不在 git 內的檔案

- `node_modules/` 與 `package-lock.json` 被 ignore
- 新機器要先 `npm install` 才能跑

## 失敗排查

- **「No .slide element found」**：HTML 內沒有 `<section class="slide">` 或它在 iframe 內
- **字型錯位 / 變成系統字**：web font 沒載完。`render.mjs` 已 `await document.fonts.ready`；若仍失敗，檢查網路與 CDN
- **CJK 變方框**：用了不支援中文的字型（如 Inter 單獨）。改用 Noto Sans TC 或同時掛上 CJK fallback
- **PNG 比預期大／小**：第一張 `.slide` 的 CSS 尺寸決定了所有張的 viewport；確認 CSS width/height 為明確 `px`，不是 `100vw` 之類
