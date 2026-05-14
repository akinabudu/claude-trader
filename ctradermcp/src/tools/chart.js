import { z } from 'zod';
import { getChartState, setSymbol, setTimeframe, getVisibleRange } from '../core/chart.js';

export function registerChartTools(server) {
  server.tool(
    'ct_chart_state',
    'Get the current chart state: active symbol, timeframe, and chart type',
    {},
    async () => {
      const result = await getChartState();
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_set_symbol',
    'Change the chart symbol (e.g. "EURUSD", "XAUUSD", "US30", "BTCUSD")',
    {
      symbol: z.string().describe('Trading instrument symbol, e.g. "EURUSD"'),
    },
    async ({ symbol }) => {
      const result = await setSymbol(symbol);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_set_timeframe',
    'Change the chart timeframe. Valid values: M1, M5, M15, M30, H1, H4, D1, W1, MN',
    {
      timeframe: z.enum(['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1', 'MN'])
        .describe('Chart timeframe'),
    },
    async ({ timeframe }) => {
      const result = await setTimeframe(timeframe);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_visible_range',
    'Get the visible price range (high/low) on the current chart',
    {},
    async () => {
      const result = await getVisibleRange();
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );
}
