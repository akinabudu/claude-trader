/**
 * Chrome DevTools Protocol connection manager for cTrader web app.
 * Connects to a Chrome/Chromium instance launched with --remote-debugging-port=9222
 * that has cTrader open (app.ctrader.com or ct.ctrader.com).
 */

import CDP from 'chrome-remote-interface';

const CDP_HOST = process.env.CDP_HOST || 'localhost';
const CDP_PORT = parseInt(process.env.CDP_PORT || '9222', 10);

// Known cTrader URL patterns
const CTRADER_URL_PATTERNS = [
  'app.ctrader.com',
  'ct.ctrader.com',
  'ctrader.com',
];

let _client = null;
let _target = null;

/**
 * Find the cTrader tab among all CDP targets.
 */
async function findCTraderTarget() {
  let targets;
  try {
    targets = await CDP.List({ host: CDP_HOST, port: CDP_PORT });
  } catch (err) {
    throw new Error(
      `Cannot reach Chrome DevTools on ${CDP_HOST}:${CDP_PORT}. ` +
      `Launch Chrome with --remote-debugging-port=${CDP_PORT}. Error: ${err.message}`
    );
  }

  const match = targets.find(
    (t) =>
      t.type === 'page' &&
      CTRADER_URL_PATTERNS.some((p) => (t.url || '').includes(p))
  );

  if (!match) {
    const urls = targets.filter((t) => t.type === 'page').map((t) => t.url);
    throw new Error(
      `No cTrader tab found. Open cTrader in the debuggable Chrome instance.\n` +
      `Available page targets:\n${urls.map((u) => `  ${u}`).join('\n') || '  (none)'}`
    );
  }

  return match;
}

/**
 * Get or create the CDP client, reconnecting if the previous one died.
 */
export async function getClient() {
  // Liveness check
  if (_client) {
    try {
      await _client.Runtime.evaluate({ expression: '1', returnByValue: true });
      return _client;
    } catch {
      _client = null;
      _target = null;
    }
  }

  _target = await findCTraderTarget();

  _client = await CDP({ host: CDP_HOST, port: CDP_PORT, target: _target.id });

  await Promise.all([
    _client.Runtime.enable(),
    _client.Page.enable(),
    _client.DOM.enable(),
    _client.Network.enable(),
  ]);

  _client.on('disconnect', () => {
    _client = null;
    _target = null;
  });

  return _client;
}

/**
 * Evaluate a JavaScript expression in the cTrader page context.
 * @param {string} expression
 * @param {{ awaitPromise?: boolean, returnByValue?: boolean }} opts
 */
export async function evaluate(expression, opts = {}) {
  const client = await getClient();
  const result = await client.Runtime.evaluate({
    expression,
    returnByValue: true,
    awaitPromise: opts.awaitPromise ?? false,
    ...opts,
  });

  if (result.exceptionDetails) {
    const msg = result.exceptionDetails.exception?.description ||
      result.exceptionDetails.text ||
      'Unknown JS error';
    throw new Error(`JS evaluation error: ${msg}`);
  }

  return result.result?.value;
}

/**
 * Evaluate an async expression (wraps in an IIFE returning a Promise).
 */
export async function evaluateAsync(expression) {
  return evaluate(`(async () => { ${expression} })()`, { awaitPromise: true });
}

/**
 * Click a DOM element matched by a CSS selector.
 */
export async function clickElement(selector) {
  return evaluate(`
    (() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) throw new Error('Element not found: ' + ${JSON.stringify(selector)});
      el.click();
      return true;
    })()
  `);
}

/**
 * Return the current target info (URL, title, id).
 */
export function getTargetInfo() {
  return _target;
}

/**
 * Close the CDP connection (no-op if already closed).
 */
export async function closeClient() {
  if (_client) {
    await _client.close();
    _client = null;
    _target = null;
  }
}
