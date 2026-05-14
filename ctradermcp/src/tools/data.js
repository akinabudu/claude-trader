import { z } from 'zod';
import { getQuote, getAccountInfo, getPositions, getOrders, getTradeHistory, getWatchlist } from '../core/data.js';

export function registerDataTools(server) {
  server.tool(
    'ct_quote',
    'Get the current bid/ask quote and spread for the active chart symbol',
    {},
    async () => {
      const result = await getQuote();
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_account',
    'Get account balance, equity, margin, free margin, and unrealized P&L',
    {},
    async () => {
      const result = await getAccountInfo();
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_positions',
    'Get all open trading positions',
    {},
    async () => {
      const result = await getPositions();
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_orders',
    'Get all pending (limit/stop) orders',
    {},
    async () => {
      const result = await getOrders();
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_history',
    'Get closed trade history',
    {
      limit: z.number().int().min(1).max(200).default(20)
        .describe('Maximum number of history rows to return'),
    },
    async ({ limit }) => {
      const result = await getTradeHistory(limit);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_watchlist',
    'Get all symbols in the watchlist/symbol panel with their current bid/ask and change',
    {},
    async () => {
      const result = await getWatchlist();
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );
}
