import { getClient, evaluate } from '../connection.js';
import { mkdirSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || join(process.cwd(), 'screenshots');

function ensureScreenshotDir() {
  if (!existsSync(SCREENSHOT_DIR)) {
    mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }
}

/**
 * Take a screenshot of the cTrader window.
 * @param {object} opts
 * @param {'full'|'chart'|'positions'|'orders'} opts.region  Which region to capture
 * @returns {{ success: boolean, filePath: string, method: string, size: number }}
 */
export async function captureScreenshot({ region = 'full' } = {}) {
  ensureScreenshotDir();

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `ctrader-${region}-${timestamp}.png`;
  const filePath = join(SCREENSHOT_DIR, filename);

  const client = await getClient();

  // If targeting a specific region, compute clip bounds via JS
  let clip;
  if (region !== 'full') {
    const selectorMap = {
      chart: '[class*="chart-area"], [class*="chartArea"], canvas[class*="chart"]',
      positions: '[class*="positions-panel"], [class*="positionsPanel"], [id*="positions"]',
      orders: '[class*="orders-panel"], [class*="ordersPanel"], [id*="orders"]',
    };
    const sel = selectorMap[region];

    if (sel) {
      const boundsRaw = await evaluate(`
        (() => {
          const el = document.querySelector(${JSON.stringify(sel)});
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return JSON.stringify({ x: r.left, y: r.top, width: r.width, height: r.height });
        })()
      `);
      if (boundsRaw) {
        const b = JSON.parse(boundsRaw);
        if (b.width > 0 && b.height > 0) {
          clip = { x: b.x, y: b.y, width: b.width, height: b.height, scale: 1 };
        }
      }
    }
  }

  const screenshotParams = {
    format: 'png',
    ...(clip ? { clip } : {}),
  };

  const { data } = await client.Page.captureScreenshot(screenshotParams);
  const buffer = Buffer.from(data, 'base64');
  writeFileSync(filePath, buffer);

  return {
    success: true,
    filePath,
    region,
    method: 'cdp',
    sizeBytes: buffer.length,
    timestamp: new Date().toISOString(),
    base64: data,
  };
}
