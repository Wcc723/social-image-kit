#!/usr/bin/env node
/**
 * Slide HTML → PNG renderer
 *
 * Usage:
 *   node render.mjs <slides.html> [outDir]
 *
 * Environment:
 *   SCALES   Comma-separated device scale factors. Default: "1,2"
 *   PREFIX   Filename prefix. Default: "slide"
 *   FORMAT   Output filename pattern, supports {prefix} {num} {scale}.
 *            Default: "{prefix}-{num}@{scale}x.png"
 *   TIMEOUT  Max wait for page load + fonts ready (ms). Default: 30000
 *
 * Conventions:
 *   - Each slide is a top-level <section class="slide"> in the HTML.
 *   - Slide size is taken from the *computed* bounding box of the first
 *     .slide element — set width/height in CSS, not via CLI flags.
 *   - PNGs land in <outDir> (defaults to <html dir>/out).
 *   - 1x + 2x outputs by default.
 */

import { chromium } from 'playwright';
import { resolve, dirname, join } from 'node:path';
import { mkdirSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
if (args.length < 1) {
  console.error('Usage: node render.mjs <slides.html> [outDir]');
  process.exit(64);
}

const htmlPath = resolve(args[0]);
if (!existsSync(htmlPath)) {
  console.error(`HTML not found: ${htmlPath}`);
  process.exit(66);
}

const outDir = args[1] ? resolve(args[1]) : join(dirname(htmlPath), 'out');
const scales = (process.env.SCALES ?? '1,2').split(',').map(s => Number(s.trim())).filter(n => n > 0);
const prefix = process.env.PREFIX ?? 'slide';
const pattern = process.env.FORMAT ?? '{prefix}-{num}@{scale}x.png';
const timeout = Number(process.env.TIMEOUT ?? 30000);

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
let totalImages = 0;

try {
  for (const scale of scales) {
    const ctx = await browser.newContext({
      viewport: { width: 800, height: 800 },
      deviceScaleFactor: scale,
    });
    const page = await ctx.newPage();

    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle', timeout });
    await page.evaluate(() => document.fonts.ready);

    const size = await page.evaluate(() => {
      const s = document.querySelector('.slide');
      if (!s) return null;
      const r = s.getBoundingClientRect();
      return { w: Math.round(r.width), h: Math.round(r.height) };
    });

    if (!size) {
      throw new Error('No .slide element found in HTML.');
    }

    await page.setViewportSize({ width: size.w, height: size.h });

    const slides = await page.$$('.slide');
    console.log(`[${scale}x] ${slides.length} slides · canvas ${size.w}×${size.h} · output ${size.w * scale}×${size.h * scale}`);

    for (let i = 0; i < slides.length; i++) {
      const num = String(i + 1).padStart(2, '0');
      const fname = pattern
        .replaceAll('{prefix}', prefix)
        .replaceAll('{num}', num)
        .replaceAll('{scale}', String(scale));
      const outPath = join(outDir, fname);
      await slides[i].scrollIntoViewIfNeeded();
      await slides[i].screenshot({ path: outPath });
      console.log(`  ✓ ${fname}`);
      totalImages++;
    }

    await ctx.close();
  }
} finally {
  await browser.close();
}

console.log(`\nDone. ${totalImages} PNGs in ${outDir}`);
