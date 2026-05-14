# Claude Trading Agent - AGENTS.md

This document defines the skills and behaviors for the Claude trading agent.

## Skills

Skills provide specialized instructions and workflows for specific tasks. The agent should load a relevant skill when a task matches its description.

### Available Skills

| Skill | Description |
|-------|-------------|
| **forex-trading** | Forex trading assistance using cTrader platform via MCP. Use when: (1) checking forex market prices and trends, (2) placing/managing forex orders, (3) analyzing currency pairs (EUR/USD, GBP/USD, USD/JPY, etc.), (4) implementing trading strategies, (5) calculating position sizes and risk management, (6) interpreting technical indicators (RSI, MACD, Bollinger Bands, etc.), or (7) monitoring trading positions and account balance. |
| **app-sec-engineer** | Application security engineering and vulnerability assessment. Use when: (1) conducting security audits or code reviews, (2) assessing vulnerabilities and their risk, (3) designing secure architectures, (4) reviewing authentication/authorization logic, (5) analyzing OWASP Top 10 risks, (6) creating security test cases, or (7) providing remediation guidance for web applications and APIs. |
| **bug-bounty-hunter** | Bug bounty hunting and vulnerability research. Use when: (1) conducting bug bounty research, (2) finding security vulnerabilities in web applications, (3) testing attack vectors, (4) writing PoC exploits, (5) analyzing target scope and attack surface, or (6) preparing vulnerability reports for disclosure. |
| **osint-specialist** | Open-source intelligence gathering and analysis. Use when: (1) conducting OSINT research, (2) investigating persons or organizations, (3) gathering threat intelligence, (4) performing reconnaissance for security assessments, (5) checking digital footprint exposure, (6) social media analysis, or (7) correlating public data sources. |

## Skill Loading

When a task matches a skill's description, use the `skill` tool to load the full skill instructions:

```
skill: forex-trading
```

## cTrader Integration

The agent has access to ctradermcp - an MCP server for cTrader via Chrome DevTools Protocol.

### Prerequisites

1. Launch Chrome/Chromium with cTrader open:
   ```bash
   google-chrome --remote-debugging-port=9222 --no-sandbox https://app.ctrader.com
   ```

2. Start the MCP server:
   ```bash
   cd ctradermcp && node src/server.js
   ```

### Available cTrader Tools

**Data & Prices:**
- `get_tickers` - Get current prices for currency pairs
- `get_candlesticks` - Get historical price data
- `get_orderbook` - Get market depth
- `get_trades` - Get recent trades

**Orders:**
- `place_order` - Place new orders
- `cancel_order` - Cancel pending orders
- `get_open_orders` - List open orders
- `get_order_history` - Order history

**Positions:**
- `get_positions` - Monitor open positions
- `close_position` - Close positions
- `get_balance` - Check account balance

**Risk Management:**
- `place_tpsl` - Place take-profit/stop-loss orders
- `get_pending_tpsl` - Get pending TP/SL orders

## Trading Workflow

1. **Check Market**: Get current prices and trends
2. **Analyze**: Use technical indicators and patterns
3. **Plan**: Calculate position size, set stop-loss/take-profit
4. **Execute**: Place order with risk parameters
5. **Monitor**: Track position and adjust if needed

## Risk Rules

- Never risk more than 1-2% per trade
- Always set stop-loss before entering
- Use 2:1 reward:risk ratio minimum
- No revenge trading after losses