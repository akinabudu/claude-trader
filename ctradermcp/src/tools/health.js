import { z } from 'zod';
import { healthCheck, discover } from '../core/health.js';

export function registerHealthTools(server) {
  server.tool(
    'ct_health_check',
    'Check the CDP connection to cTrader and verify the app is loaded',
    {},
    async () => {
      const result = await healthCheck();
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_discover',
    'Discover available cTrader DOM elements and global JS objects for debugging',
    {},
    async () => {
      const result = await discover();
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );
}
