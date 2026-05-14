import { evaluate } from '../connection.js';

/**
 * Get the current bid/ask quote for the active symbol.
 */
export async function getQuote() {
  const raw = await evaluate(`
    (() => {
      // cTrader uses Fela CSS modules — bid/ask are in div.root_tj (two elements, sorted)
      // and the active symbol is in div.root_ck
      const priceDivs = [...document.querySelectorAll('div.root_tj')];
      const prices = priceDivs
        .map(d => parseFloat(d.textContent?.trim().replace(/\\s/g, '')))
        .filter(n => !isNaN(n))
        .sort((a, b) => a - b);
      const bid = prices[0] ?? null;
      const ask = prices[1] ?? null;
      const spread = (ask !== null && bid !== null) ? (ask - bid).toFixed(2) : null;

      // Find the symbol div: multiple root_ck elements exist; the symbol is
      // the one whose text is purely uppercase letters/digits (e.g. "BTCUSD")
      const symbolEl = [...document.querySelectorAll('div.root_ck')]
        .find(el => el.children.length === 0 && /^[A-Z0-9]{3,10}$/.test(el.textContent?.trim()));
      const symbol = symbolEl?.textContent?.trim() || null;

      return JSON.stringify({
        symbol,
        bid: bid !== null ? String(bid) : null,
        ask: ask !== null ? String(ask) : null,
        spread,
        timestamp: new Date().toISOString(),
      });
    })()
  `);

  return JSON.parse(raw);
}

/**
 * Get account balance and equity information.
 */
export async function getAccountInfo() {
  const raw = await evaluate(`
    (() => {
      // cTrader account toolbar uses Fela CSS modules.
      // The account info container has class root_mt and contains spans in order:
      //   [0] broker name, [1] account type (Demo/Live), [2] account number,
      //   [3] balance (e.g. "USD 28 622.07"), [4] leverage (e.g. "1:500")
      const acct = document.querySelector('.root_mt');
      const spans = acct ? [...acct.querySelectorAll('span')] : [];

      const balanceText = spans[3]?.textContent?.trim() || null;
      // Parse "USD 28 622.07" -> 28622.07
      const balance = balanceText
        ? parseFloat(balanceText.replace(/[^\\d.]/g, '')) || null
        : null;

      return JSON.stringify({
        balance,
        equity: null,       // not directly visible in toolbar; open account summary for this
        margin: null,
        freeMargin: null,
        marginLevel: null,
        unrealizedPnl: null,
        balanceText,
        accountNumber: spans[2]?.textContent?.trim() || null,
        accountType: spans[1]?.textContent?.trim() || null,
        broker: spans[0]?.textContent?.trim() || null,
        leverage: spans[4]?.textContent?.trim() || null,
        timestamp: new Date().toISOString(),
      });
    })()
  `);

  return JSON.parse(raw);
}

/**
 * Get open positions from the positions panel.
 */
export async function getPositions() {
  const raw = await evaluate(`
    (() => {
      // Look for the positions table rows
      const rows = Array.from(document.querySelectorAll(
        '[class*="position"] tr, [class*="positions"] tr, ' +
        '[data-cy="position-row"], [class*="trade-row"]'
      )).filter(r => r.cells && r.cells.length > 2);

      if (rows.length === 0) {
        // Try a more generic table inside a positions panel
        const panel = document.querySelector(
          '[class*="positions-panel"], [class*="positionsPanel"], ' +
          '[id*="positions"], [data-panel="positions"]'
        );
        if (!panel) return JSON.stringify({ positions: [], source: 'not_found' });

        const tableRows = Array.from(panel.querySelectorAll('tbody tr')).filter(r => r.cells?.length > 1);
        const positions = tableRows.map(r => ({
          cells: Array.from(r.cells).map(c => c.textContent?.trim()),
        }));
        return JSON.stringify({ positions, source: 'panel_table' });
      }

      const positions = rows.map(r => ({
        cells: Array.from(r.cells || []).map(c => c.textContent?.trim()),
      }));

      return JSON.stringify({ positions, source: 'position_rows', count: positions.length });
    })()
  `);

  return JSON.parse(raw);
}

/**
 * Get pending orders.
 */
export async function getOrders() {
  const raw = await evaluate(`
    (() => {
      const panel = document.querySelector(
        '[class*="orders-panel"], [class*="ordersPanel"], ' +
        '[id*="orders"], [data-panel="orders"]'
      );

      if (!panel) return JSON.stringify({ orders: [], source: 'panel_not_found' });

      const rows = Array.from(panel.querySelectorAll('tbody tr')).filter(r => r.cells?.length > 1);
      const orders = rows.map(r => ({
        cells: Array.from(r.cells).map(c => c.textContent?.trim()),
      }));

      return JSON.stringify({ orders, count: orders.length, source: 'orders_panel' });
    })()
  `);

  return JSON.parse(raw);
}

/**
 * Get trade history from the history panel.
 * @param {number} limit  Max number of history rows to return (default 20)
 */
export async function getTradeHistory(limit = 20) {
  const raw = await evaluate(`
    (() => {
      const lim = ${limit};
      const panel = document.querySelector(
        '[class*="history-panel"], [class*="historyPanel"], ' +
        '[id*="history"], [data-panel="history"]'
      );

      if (!panel) return JSON.stringify({ history: [], source: 'panel_not_found' });

      const rows = Array.from(panel.querySelectorAll('tbody tr'))
        .filter(r => r.cells?.length > 1)
        .slice(0, lim);

      const history = rows.map(r => ({
        cells: Array.from(r.cells).map(c => c.textContent?.trim()),
      }));

      return JSON.stringify({ history, count: history.length });
    })()
  `);

  return JSON.parse(raw);
}

/**
 * Read all visible symbol quotes from the watchlist/symbol panel.
 */
export async function getWatchlist() {
  const raw = await evaluate(`
    (() => {
      // cTrader symbol panel rows
      const rows = Array.from(document.querySelectorAll(
        '[class*="symbol-list"] [class*="row"], [class*="symbolList"] [class*="row"], ' +
        '[class*="watchlist"] [class*="item"], [data-cy="symbol-list-item"]'
      ));

      if (rows.length === 0) {
        return JSON.stringify({ symbols: [], source: 'not_found' });
      }

      const symbols = rows.map(r => {
        const name = r.querySelector('[class*="name"], [class*="symbol"]')?.textContent?.trim();
        const bid = r.querySelector('[class*="bid"]')?.textContent?.trim();
        const ask = r.querySelector('[class*="ask"]')?.textContent?.trim();
        const change = r.querySelector('[class*="change"]')?.textContent?.trim();
        return { name, bid, ask, change };
      }).filter(s => s.name);

      return JSON.stringify({ symbols, count: symbols.length });
    })()
  `);

  return JSON.parse(raw);
}
