import { evaluate, getClient } from '../connection.js';

/**
 * Click an element by various matching strategies.
 * @param {object} opts
 * @param {string} [opts.selector]   CSS selector
 * @param {string} [opts.text]       Visible text content (partial match)
 * @param {string} [opts.ariaLabel] aria-label attribute
 */
export async function clickElement({ selector, text, ariaLabel }) {
  const result = await evaluate(`
    (() => {
      let el = null;

      ${selector ? `
      el = document.querySelector(${JSON.stringify(selector)});
      if (el) { el.click(); return JSON.stringify({ success: true, method: 'selector', matched: ${JSON.stringify(selector)} }); }
      ` : ''}

      ${ariaLabel ? `
      el = document.querySelector('[aria-label="${ariaLabel}"]');
      if (!el) el = Array.from(document.querySelectorAll('[aria-label]')).find(e => e.getAttribute('aria-label').toLowerCase().includes(${JSON.stringify(ariaLabel.toLowerCase())}));
      if (el) { el.click(); return JSON.stringify({ success: true, method: 'aria-label', matched: el.getAttribute('aria-label') }); }
      ` : ''}

      ${text ? `
      const allEls = Array.from(document.querySelectorAll('button, a, [role="button"], [role="menuitem"], [class*="btn"], [class*="tab"]'));
      el = allEls.find(e => e.textContent?.trim().toLowerCase().includes(${JSON.stringify(text.toLowerCase())}));
      if (el) { el.click(); return JSON.stringify({ success: true, method: 'text', matched: el.textContent?.trim() }); }
      ` : ''}

      return JSON.stringify({ success: false, error: 'Element not found' });
    })()
  `);

  return JSON.parse(result);
}

/**
 * Open or close a specific panel in cTrader.
 * @param {'positions'|'orders'|'history'|'symbols'|'chart'} panel
 * @param {'open'|'close'|'toggle'} action
 */
export async function managePanel(panel, action = 'open') {
  const panelTabMap = {
    positions: ['Positions', 'POSITIONS', 'position'],
    orders: ['Orders', 'ORDERS', 'order'],
    history: ['History', 'HISTORY', 'history'],
    symbols: ['Symbols', 'SYMBOLS', 'symbols', 'watchlist'],
    chart: ['Chart', 'CHART'],
  };

  const labels = panelTabMap[panel] || [panel];

  const result = await evaluate(`
    (() => {
      const labels = ${JSON.stringify(labels)};
      const tabs = Array.from(document.querySelectorAll(
        '[role="tab"], [class*="tab-item"], [class*="tabItem"], [class*="panel-tab"]'
      ));
      const tab = tabs.find(t => labels.some(l => t.textContent?.trim().toLowerCase().includes(l.toLowerCase())));

      if (!tab) return JSON.stringify({ success: false, error: 'Panel tab not found: ' + labels[0] });

      const isActive = tab.classList.toString().includes('active') || tab.getAttribute('aria-selected') === 'true';

      if (${JSON.stringify(action)} === 'open' && !isActive) {
        tab.click();
        return JSON.stringify({ success: true, action: 'opened', panel: labels[0] });
      } else if (${JSON.stringify(action)} === 'close' && isActive) {
        tab.click();
        return JSON.stringify({ success: true, action: 'closed', panel: labels[0] });
      } else if (${JSON.stringify(action)} === 'toggle') {
        tab.click();
        return JSON.stringify({ success: true, action: 'toggled', panel: labels[0] });
      }

      return JSON.stringify({ success: true, action: 'no_change', panel: labels[0], wasActive: isActive });
    })()
  `);

  return JSON.parse(result);
}

/**
 * Send keyboard input to the page.
 * @param {string} key  Key name (e.g. "F9", "Enter", "Escape")
 * @param {object} modifiers  { ctrl, shift, alt, meta }
 */
export async function pressKey(key, modifiers = {}) {
  const client = await getClient();
  await client.Input.dispatchKeyEvent({
    type: 'keyDown',
    key,
    code: key,
    modifiers:
      ((modifiers.alt ? 1 : 0) |
        (modifiers.ctrl ? 2 : 0) |
        (modifiers.meta ? 4 : 0) |
        (modifiers.shift ? 8 : 0)),
  });
  await client.Input.dispatchKeyEvent({
    type: 'keyUp',
    key,
    code: key,
  });
  return { success: true, key, modifiers };
}

/**
 * Type text into the currently focused element.
 * @param {string} text
 */
export async function typeText(text) {
  const client = await getClient();
  await client.Input.insertText({ text });
  return { success: true };
}

/**
 * Click at exact viewport coordinates.
 * @param {number} x
 * @param {number} y
 */
export async function clickAt(x, y) {
  const client = await getClient();
  await client.Input.dispatchMouseEvent({ type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await client.Input.dispatchMouseEvent({ type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  return { success: true, x, y };
}

/**
 * Execute arbitrary JavaScript in the page context.
 * @param {string} expression
 */
export async function executeScript(expression) {
  const result = await evaluate(`
    (async () => {
      try {
        const result = await Promise.resolve(eval(${JSON.stringify(expression)}));
        return JSON.stringify({ success: true, result: result !== undefined ? String(result) : null });
      } catch (e) {
        return JSON.stringify({ success: false, error: e.message });
      }
    })()
  `, { awaitPromise: true });

  return JSON.parse(result);
}
