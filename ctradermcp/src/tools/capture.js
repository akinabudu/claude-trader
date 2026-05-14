import { z } from 'zod';
import { captureScreenshot } from '../core/capture.js';

export function registerCaptureTools(server) {
  server.tool(
    'ct_screenshot',
    'Take a screenshot of the cTrader window or a specific region',
    {
      region: z.enum(['full', 'chart', 'positions', 'orders']).default('full')
        .describe('Which region to capture'),
    },
    async ({ region }) => {
      const result = await captureScreenshot({ region });
      const { base64, ...meta } = result;
      return {
        content: [
          { type: 'image', data: base64, mimeType: 'image/png' },
          { type: 'text', text: JSON.stringify(meta, null, 2) },
        ],
      };
    }
  );
}
