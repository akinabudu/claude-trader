import { evaluate } from '../connection.js';

/**
 * Get the current chart state: symbol, timeframe, chart type.
 * Tries multiple selector strategies to handle cTrader's various versions.
 */
export async function getChartState() {
  const raw = await evaluate(`
    (() => {
      // Strategy 1: read from visible header/toolbar elements
      const symbolEl = document.querySelector(
        '[class*="symbol-name"], [class*="symbolName"], [class*="instrument-name"], ' +
        '[data-cy="symbol-name"], .ct-symbol-name'
      );
      const timeframeEl = document.querySelector(
        '[class*="timeframe"][class*="selected"], [class*="period"][class*="active"], ' +
        '[class*="resolution"][class*="current"], [data-cy="timeframe-selected"]'
      );
      const chartTypeEl = document.querySelector(
        '[class*="chart-type"][class*="active"], [class*="chartType"][class*="selected"]'
      );

      // Strategy 2: look for Angular component data or window state
      let angularSymbol = null;
      try {
        const appRoot = document.querySelector('app-root') || document.querySelector('[ng-version]');
        if (appRoot && appRoot.__ngContext__) {
          // Walk Angular context to find chart state — best-effort
          const ctx = appRoot.__ngContext__;
          if (Array.isArray(ctx)) {
            for (const item of ctx) {
              if (item && typeof item === 'object' && item.symbol) {
                angularSymbol = item.symbol;
                break;
              }
            }
          }
        }
      } catch {}

      return JSON.stringify({
        symbol: symbolEl?.textContent?.trim() || angularSymbol || null,
        timeframe: timeframeEl?.textContent?.trim() || null,
        chartType: chartTypeEl?.textContent?.trim() || null,
        symbolElFound: !!symbolEl,
        timeframeElFound: !!timeframeEl,
      });
    })()
  `);

  return JSON.parse(raw);
}

/**
 * Change the chart symbol by interacting with the symbol search box.
 * @param {string} symbol  e.g. "EURUSD", "XAUUSD", "US30"
 */
export async function setSymbol(symbol) {
  const result = await evaluate(`
    (async () => {
      const sym = ${JSON.stringify(symbol.toUpperCase())};

      // Find the symbol search input (various cTrader versions)
      const searchInput = document.querySelector(
        'input[placeholder*="symbol"], input[placeholder*="Symbol"], ' +
        'input[placeholder*="search"], [class*="symbol-search"] input, ' +
        '[class*="symbolSearch"] input, [data-cy="symbol-search"] input'
      );

      if (!searchInput) {
        // Try clicking the symbol name to open search
        const symbolDisplay = document.querySelector(
          '[class*="symbol-name"], [class*="symbolName"], [class*="instrument-name"]'
        );
        if (symbolDisplay) {
          symbolDisplay.click();
          await new Promise(r => setTimeout(r, 500));
        }
      }

      const input = document.querySelector(
        'input[placeholder*="symbol"], input[placeholder*="Symbol"], ' +
        'input[placeholder*="search"], [class*="symbol-search"] input, ' +
        '[class*="symbolSearch"] input, [data-cy="symbol-search"] input'
      );

      if (!input) {
        return JSON.stringify({ success: false, error: 'Symbol search input not found' });
      }

      // Clear and type the symbol
      input.focus();
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 200));

      // Type character by character
      for (const char of sym) {
        input.value += char;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(r => setTimeout(r, 50));
      }

      await new Promise(r => setTimeout(r, 800));

      // Click the first result
      const firstResult = document.querySelector(
        '[class*="search-result"]:first-child, [class*="searchResult"]:first-child, ' +
        '[class*="symbol-item"]:first-child, [class*="symbolItem"]:first-child, ' +
        '[data-cy="symbol-result"]:first-child'
      );

      if (firstResult) {
        firstResult.click();
        return JSON.stringify({ success: true, symbol: sym });
      }

      // Fallback: press Enter
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      return JSON.stringify({ success: true, symbol: sym, method: 'enter_key' });
    })()
  `, { awaitPromise: true });

  return JSON.parse(result);
}

/**
 * Change the chart timeframe.
 * @param {string} timeframe  e.g. "M1", "M5", "M15", "H1", "H4", "D1", "W1", "MN"
 */
export async function setTimeframe(timeframe) {
  const result = await evaluate(`
    (() => {
      const tf = ${JSON.stringify(timeframe.toUpperCase())};

      // cTrader timeframe button labels
      const aliases = {
        '1': 'M1', 'M1': 'M1', '1M': 'M1',
        '5': 'M5', 'M5': 'M5', '5M': 'M5',
        '15': 'M15', 'M15': 'M15', '15M': 'M15',
        '30': 'M30', 'M30': 'M30', '30M': 'M30',
        '60': 'H1', 'H1': 'H1', '1H': 'H1',
        '240': 'H4', 'H4': 'H4', '4H': 'H4',
        'D': 'D1', 'D1': 'D1', '1D': 'D1',
        'W': 'W1', 'W1': 'W1', '1W': 'W1',
        'MN': 'MN', '1MN': 'MN', 'MONTH': 'MN',
      };
      const label = aliases[tf] || tf;

      // Find the matching timeframe button
      const buttons = Array.from(document.querySelectorAll(
        'button, [role="button"], [class*="timeframe"], [class*="period"], [class*="resolution"]'
      ));
      const btn = buttons.find(b => b.textContent?.trim() === label);
      if (btn) {
        btn.click();
        return JSON.stringify({ success: true, timeframe: label });
      }

      return JSON.stringify({ success: false, error: 'Timeframe button not found: ' + label });
    })()
  `);

  return JSON.parse(result);
}

/**
 * Get visible price range from the chart.
 */
export async function getVisibleRange() {
  const raw = await evaluate(`
    (() => {
      // Try to read from chart canvas or data attributes
      const priceHigh = document.querySelector('[class*="price-high"], [class*="priceHigh"]');
      const priceLow = document.querySelector('[class*="price-low"], [class*="priceLow"]');
      return JSON.stringify({
        high: priceHigh?.textContent?.trim() || null,
        low: priceLow?.textContent?.trim() || null,
      });
    })()
  `);

  return JSON.parse(raw);
}
