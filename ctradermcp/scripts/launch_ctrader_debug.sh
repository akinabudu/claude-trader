#!/usr/bin/env bash
# Launch Chrome/Chromium with cTrader open and CDP debugging enabled on port 9222
# Usage: ./scripts/launch_ctrader_debug.sh [port]

PORT="${1:-9222}"
CTRADER_URL="https://app.ctrader.com"
PROFILE_DIR="${HOME}/.config/ctrader-debug-profile"

echo "[ctradermcp] Launching Chrome with remote debugging on port ${PORT}..."
echo "[ctradermcp] cTrader URL: ${CTRADER_URL}"
echo "[ctradermcp] Chrome profile: ${PROFILE_DIR}"

mkdir -p "${PROFILE_DIR}"

# Detect Chrome/Chromium binary
CHROME_BIN=""
for candidate in \
  "google-chrome" \
  "google-chrome-stable" \
  "chromium" \
  "chromium-browser" \
  "/usr/bin/google-chrome" \
  "/usr/bin/chromium" \
  "/usr/bin/chromium-browser" \
  "/snap/bin/chromium" \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; do
  if command -v "${candidate}" &>/dev/null || [ -f "${candidate}" ]; then
    CHROME_BIN="${candidate}"
    break
  fi
done

if [ -z "${CHROME_BIN}" ]; then
  echo "[ctradermcp] ERROR: Chrome/Chromium not found. Install it first."
  exit 1
fi

echo "[ctradermcp] Using browser: ${CHROME_BIN}"

exec "${CHROME_BIN}" \
  --remote-debugging-port="${PORT}" \
  --user-data-dir="${PROFILE_DIR}" \
  --no-first-run \
  --no-default-browser-check \
  --disable-background-timer-throttling \
  --disable-renderer-backgrounding \
  "${CTRADER_URL}" &

echo "[ctradermcp] Chrome launched (PID: $!)"
echo "[ctradermcp] CDP available at: http://localhost:${PORT}/json"
echo ""
echo "Next steps:"
echo "  1. Log in to cTrader in the browser"
echo "  2. Start the MCP server: node src/server.js"
echo "  3. In Claude Code, run: ct_health_check"
