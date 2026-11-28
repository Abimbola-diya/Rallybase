import fs from 'node:fs';
import { chromium } from 'playwright';

const URL = process.env.BENCH_URL || 'http://localhost:5174/';

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const EXECUTABLE_PATH = CHROME_CANDIDATES.find((p) => fs.existsSync(p));

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p));
  return Number(sorted[idx].toFixed(2));
}

async function runIntroScenario(label, cpuRate, extraArgs = []) {
  const browser = await chromium.launch({
    headless: true,
    ...(EXECUTABLE_PATH ? { executablePath: EXECUTABLE_PATH } : { channel: 'chrome' }),
    args: [
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      ...extraArgs,
    ],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const client = await context.newCDPSession(page);

    if (cpuRate > 1) {
      await client.send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
    }

    await page.addInitScript(() => {
      window.__perfData = {
        frameDeltas: [],
        spinDeltas: [],
        longTasks: [],
        capturingSpin: false,
      };

      let last = performance.now();
      const loop = (now) => {
        const dt = now - last;
        last = now;
        if (dt > 0 && dt < 5000) {
          if (window.__perfData.capturingSpin) {
            window.__perfData.spinDeltas.push(dt);
          } else {
            window.__perfData.frameDeltas.push(dt);
          }
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);

      if ('PerformanceObserver' in window) {
        try {
          const obs = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              window.__perfData.longTasks.push({
                name: entry.name,
                duration: Number(entry.duration.toFixed(2)),
                startTime: Number(entry.startTime.toFixed(2)),
              });
            }
          });
          obs.observe({ entryTypes: ['longtask'] });
        } catch {
          // Ignore if longtask unsupported
        }
      }
    });

    const navStart = performance.now();
    await page.goto(URL, { waitUntil: 'domcontentloaded' });

    // Wait for intro timeline to complete and mount visible BrandBallLogo (WebGL canvas or SVG fallback)
    const brandMark = page
      .locator(
        '[data-rally-brand-slot]:visible canvas, [data-rally-brand-slot]:visible [data-ball-fallback="svg"]'
      )
      .first();

    let completed = true;
    try {
      await brandMark.waitFor({ state: 'visible', timeout: 45000 });
    } catch {
      completed = false;
    }

    const handoffElapsedMs = Number((performance.now() - navStart).toFixed(1));
    const rendererKind = completed
      ? await brandMark.evaluate((el) => el.tagName.toLowerCase())
      : 'timed-out';

    let box = null;
    if (completed) {
      // Allow landing spin + spring physics (~700ms) then start isolated BrandBallLogo spin benchmark
      await page.waitForTimeout(700);
      box = await brandMark.boundingBox();
      await page.evaluate(() => {
        window.__perfData.capturingSpin = true;
      });

      if (box) {
        // Trigger pointer click (elastic squash-and-stretch + X/Y spin kick) + hover sweep
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5);
        await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.4, { steps: 8 });
      }
      await page.waitForTimeout(800);
    }

    const metrics = await page.evaluate(() => window.__perfData);

    const introSorted = [...metrics.frameDeltas].sort((a, b) => a - b);
    const spinSorted = [...metrics.spinDeltas].sort((a, b) => a - b);
    const introAvgDt =
      metrics.frameDeltas.reduce((acc, v) => acc + v, 0) / Math.max(1, metrics.frameDeltas.length);
    const spinAvgDt =
      metrics.spinDeltas.reduce((acc, v) => acc + v, 0) / Math.max(1, metrics.spinDeltas.length);

    return {
      label,
      cpuRate,
      completed,
      rendererKind,
      handoffElapsedMs,
      slotSize: box ? `${Math.round(box.width)}x${Math.round(box.height)}` : 'none',
      intro: {
        frames: metrics.frameDeltas.length,
        avgFps: Number((1000 / introAvgDt).toFixed(1)),
        p50Ms: percentile(introSorted, 0.5),
        p95Ms: percentile(introSorted, 0.95),
        maxMs: Number((introSorted[introSorted.length - 1] ?? 0).toFixed(2)),
        jankOver25ms: metrics.frameDeltas.filter((d) => d > 25).length,
        stutterOver50ms: metrics.frameDeltas.filter((d) => d > 50).length,
      },
      webglSpin: {
        frames: metrics.spinDeltas.length,
        avgFps: Number((1000 / spinAvgDt).toFixed(1)),
        p50Ms: percentile(spinSorted, 0.5),
        p95Ms: percentile(spinSorted, 0.95),
        maxMs: Number((spinSorted[spinSorted.length - 1] ?? 0).toFixed(2)),
        stutterOver50ms: metrics.spinDeltas.filter((d) => d > 50).length,
      },
      longTasks: {
        count: metrics.longTasks.length,
        totalMs: Number(metrics.longTasks.reduce((s, t) => s + t.duration, 0).toFixed(1)),
        maxMs: Number(Math.max(0, ...metrics.longTasks.map((t) => t.duration)).toFixed(1)),
      },
    };
  } finally {
    await browser.close();
  }
}

async function runNoWebglFallbackCheck() {
  const browser = await chromium.launch({
    headless: true,
    ...(EXECUTABLE_PATH ? { executablePath: EXECUTABLE_PATH } : { channel: 'chrome' }),
    args: ['--disable-webgl', '--disable-webgl2'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(URL, { waitUntil: 'domcontentloaded' });
    const skipBtn = page.getByRole('button', { name: /skip/i });
    await skipBtn.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
    }
    const fallback = page.locator('[data-rally-brand-slot]:visible [data-ball-fallback="svg"]').first();
    await fallback.waitFor({ state: 'visible', timeout: 15000 });
    const box = await fallback.boundingBox();
    return {
      fallbackRendered: Boolean(box && box.width >= 20 && box.height >= 20),
      fallbackSize: box ? `${Math.round(box.width)}x${Math.round(box.height)}` : 'none',
    };
  } finally {
    await browser.close();
  }
}

const results = [];
results.push(await runIntroScenario('Baseline (1x CPU + SwiftShader)', 1, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']));
results.push(await runIntroScenario('Low-End Device (4x CPU + SwiftShader)', 4, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']));
results.push(await runIntroScenario('Budget Mobile (6x CPU + SwiftShader)', 6, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']));
const fallbackResult = await runNoWebglFallbackCheck();

console.log(JSON.stringify({ benchmarks: results, noWebglFallback: fallbackResult }, null, 2));
