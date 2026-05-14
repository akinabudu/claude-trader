import { getClient, evaluate, getTargetInfo } from '../connection.js';

/**
 * Check CDP connection and verify cTrader is loaded.
 */
export async function healthCheck() {
  const client = await getClient();
  const target = getTargetInfo();

  // Check the page title and URL
  const pageInfo = await evaluate(`
    JSON.stringify({
      title: document.title,
      url: location.href,
      readyState: document.readyState,
    })
  `);

  const info = JSON.parse(pageInfo);

  // Try to detect if cTrader app is fully initialized
  // cTrader uses Fela CSS modules with obfuscated class names — detect via stable UI elements:
  // div.root_tj = bid/ask price display; div.root_ck = active symbol name
  const appReady = await evaluate(`
    (() => {
      const priceEls = document.querySelectorAll('div.root_tj');
      const symbolEl = [...document.querySelectorAll('div.root_ck')]
        .find(el => el.children.length === 0 && /^[A-Z0-9]{3,10}$/.test(el.textContent?.trim()));
      return JSON.stringify({
        hasChart: priceEls.length >= 2,
        hasSidebar: !!symbolEl,
        bodyChildren: document.body.children.length,
      });
    })()
  `);

  const appState = JSON.parse(appReady);

  return {
    cdp_connected: true,
    target_id: target?.id,
    url: info.url,
    title: info.title,
    ready_state: info.readyState,
    app_detected: appState.hasChart || appState.hasSidebar,
    ...appState,
  };
}

/**
 * Dump all discoverable global objects and key DOM elements for debugging.
 */
export async function discover() {
  const globals = await evaluate(`
    (() => {
      const keys = Object.keys(window).filter(k => {
        try {
          const v = window[k];
          return (
            k.toLowerCase().includes('trade') ||
            k.toLowerCase().includes('chart') ||
            k.toLowerCase().includes('order') ||
            k.toLowerCase().includes('position') ||
            k.toLowerCase().includes('account') ||
            k.toLowerCase().includes('symbol') ||
            k.toLowerCase().includes('ct')
          );
        } catch { return false; }
      }).slice(0, 60);

      const selectors = [
        '[class*="chart"]',
        '[class*="symbol"]',
        '[class*="order"]',
        '[class*="position"]',
        '[class*="balance"]',
        '[class*="trade"]',
        '[data-testid]',
        '[ng-version]',
      ].map(s => ({ selector: s, count: document.querySelectorAll(s).length }));

      return JSON.stringify({ globals: keys, selectors });
    })()
  `);

  return JSON.parse(globals);
}
