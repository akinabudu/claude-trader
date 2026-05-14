import { z } from 'zod';
import { clickElement, managePanel, pressKey, typeText, clickAt, executeScript } from '../core/ui.js';

export function registerUiTools(server) {
  server.tool(
    'ct_click',
    'Click a UI element by CSS selector, visible text, or aria-label',
    {
      selector: z.string().optional().describe('CSS selector'),
      text: z.string().optional().describe('Visible text content (partial match)'),
      aria_label: z.string().optional().describe('aria-label attribute value'),
    },
    async ({ selector, text, aria_label }) => {
      const result = await clickElement({ selector, text, ariaLabel: aria_label });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_panel',
    'Open, close, or toggle a cTrader panel',
    {
      panel: z.enum(['positions', 'orders', 'history', 'symbols', 'chart'])
        .describe('Panel to manage'),
      action: z.enum(['open', 'close', 'toggle']).default('open'),
    },
    async ({ panel, action }) => {
      const result = await managePanel(panel, action);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_key',
    'Press a keyboard key or shortcut in the cTrader window',
    {
      key: z.string().describe('Key name, e.g. "F9", "Enter", "Escape", "F10"'),
      ctrl: z.boolean().default(false),
      shift: z.boolean().default(false),
      alt: z.boolean().default(false),
    },
    async ({ key, ctrl, shift, alt }) => {
      const result = await pressKey(key, { ctrl, shift, alt });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_type',
    'Type text into the currently focused element in cTrader',
    {
      text: z.string().describe('Text to type'),
    },
    async ({ text }) => {
      const result = await typeText(text);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_click_at',
    'Click at exact viewport coordinates',
    {
      x: z.number().describe('X coordinate in pixels'),
      y: z.number().describe('Y coordinate in pixels'),
    },
    async ({ x, y }) => {
      const result = await clickAt(x, y);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_eval',
    'Execute arbitrary JavaScript in the cTrader page context',
    {
      expression: z.string().describe('JavaScript expression to evaluate'),
    },
    async ({ expression }) => {
      const result = await executeScript(expression);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );
}
