#!/usr/bin/env node
/**
 * ctradermcp — MCP server for cTrader via Chrome DevTools Protocol
 *
 * Launch Chrome/Chromium with cTrader open:
 *   google-chrome --remote-debugging-port=9222 --no-sandbox https://app.ctrader.com
 *
 * Then start this server:
 *   node src/server.js
 *
 * Add to ~/.claude/.mcp.json:
 *   {
 *     "ctradermcp": {
 *       "command": "node",
 *       "args": ["/path/to/ctradermcp/src/server.js"]
 *     }
 *   }
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import { registerHealthTools } from './tools/health.js';
import { registerChartTools } from './tools/chart.js';
import { registerDataTools } from './tools/data.js';
import { registerOrderTools } from './tools/orders.js';
import { registerCaptureTools } from './tools/capture.js';
import { registerUiTools } from './tools/ui.js';

const server = new McpServer({
  name: 'ctradermcp',
  version: '1.0.0',
  description: 'MCP server for cTrader via Chrome DevTools Protocol',
});

// Register all tool groups
registerHealthTools(server);
registerChartTools(server);
registerDataTools(server);
registerOrderTools(server);
registerCaptureTools(server);
registerUiTools(server);

// Start listening on stdio
const transport = new StdioServerTransport();
await server.connect(transport);

process.stderr.write('[ctradermcp] Server started. Waiting for MCP client...\n');
