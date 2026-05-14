# Claude Trader

MCP server that lets Claude control cTrader via Chrome DevTools Protocol (CDP).

## Architecture

```
ctradermcp/
  src/
    server.js          # MCP stdio entry point
    connection.js      # CDP connection manager (singleton, auto-reconnects)
    core/              # Business logic (pure functions, no MCP coupling)
      health.js        # CDP health check + DOM discovery
      chart.js         # Symbol/timeframe control, visible range
      data.js          # Quotes, account info, positions, orders, history, watchlist
      orders.js        # Market/limit order placement, close, cancel, modify
      capture.js       # Screenshots via CDP Page.captureScreenshot (returns base64)
      ui.js            # Generic DOM clicks, keyboard, panel management, JS eval
    tools/             # MCP tool registrations (thin wrappers around core/)
```

## Setup

### 1. Launch cTrader in debuggable Chrome

```bash
./ctradermcp/scripts/launch_ctrader_debug.sh
# Then log in to cTrader in the browser window that opens
```

### 2. Start the MCP server (handled automatically by Claude Code via .mcp.json)

```bash
cd ctradermcp && node src/server.js
```

### 3. Verify connection

```
ct_health_check
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `CDP_HOST` | `localhost` | Chrome DevTools host |
| `CDP_PORT` | `9222` | Chrome DevTools port |
| `SCREENSHOT_DIR` | `./screenshots` | Where screenshots are saved |

## Available MCP Tools

| Tool | Description |
|------|-------------|
| `ct_health_check` | Verify CDP connection and cTrader app state |
| `ct_discover` | Dump DOM elements and global JS objects (debugging) |
| `ct_chart_state` | Current symbol, timeframe, chart type |
| `ct_set_symbol` | Change chart symbol (e.g. `EURUSD`, `XAUUSD`) |
| `ct_set_timeframe` | Change timeframe: M1 M5 M15 M30 H1 H4 D1 W1 MN |
| `ct_visible_range` | Visible price high/low on current chart |
| `ct_quote` | Current bid/ask and spread for active symbol |
| `ct_account` | Balance, equity, margin, free margin, P&L |
| `ct_positions` | All open positions |
| `ct_orders` | All pending limit/stop orders |
| `ct_history` | Closed trade history (default 20 rows, max 200) |
| `ct_watchlist` | Watchlist symbols with bid/ask/change |
| `ct_market_order` | Place market buy/sell (with optional SL/TP) |
| `ct_limit_order` | Place limit order at specific price |
| `ct_close_position` | Close position by ID, or `"all"` |
| `ct_cancel_order` | Cancel pending order by ID, or `"all"` |
| `ct_modify_position` | Update SL/TP on existing position |
| `ct_screenshot` | Screenshot of cTrader (returns image to Claude) |
| `ct_click` | Click by CSS selector, text, or aria-label |
| `ct_click_at` | Click at viewport coordinates (x, y) |
| `ct_panel` | Open/close/toggle: positions orders history symbols chart |
| `ct_key` | Press keyboard shortcut (F9, Enter, Escape, etc.) |
| `ct_type` | Type text into focused element |
| `ct_eval` | Execute arbitrary JS in cTrader page context |

## Trading Workflow

1. `ct_health_check` — confirm connection
2. `ct_chart_state` → `ct_set_symbol` → `ct_quote` — navigate to instrument
3. `ct_screenshot` — visually inspect the chart (Claude sees the image)
4. `ct_account` — check available margin
5. `ct_market_order` / `ct_limit_order` — place trade with SL/TP
6. `ct_positions` → `ct_modify_position` / `ct_close_position` — manage

## Risk Rules

- Never risk more than 1-2% of account per trade
- Always set stop-loss before entering a position
- Use minimum 2:1 reward-to-risk ratio
- No revenge trading after losses
