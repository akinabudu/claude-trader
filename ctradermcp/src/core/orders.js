import { evaluate } from '../connection.js';

/**
 * Place a market order (buy or sell).
 *
 * @param {object} params
 * @param {'buy'|'sell'} params.side
 * @param {number} params.volume     Lot size, e.g. 0.1
 * @param {number} [params.stopLoss]  Price level for SL
 * @param {number} [params.takeProfit] Price level for TP
 * @param {string} [params.comment]   Order comment/label
 */
export async function placeMarketOrder({ side, volume, stopLoss, takeProfit, comment }) {
  const result = await evaluate(`
    (async () => {
      const side = ${JSON.stringify(side)};
      const volume = ${volume};

      // Find and click the "New order" button (matched by exact text)
      const newOrderBtn = [...document.querySelectorAll('button')]
        .find(b => b.textContent?.trim() === 'New order');
      if (!newOrderBtn) {
        return JSON.stringify({ success: false, error: 'New order button not found' });
      }
      newOrderBtn.click();
      await new Promise(r => setTimeout(r, 1200));

      // Locate the dialog by finding a container that includes the title and inputs.
      // cTrader uses Fela obfuscated classes so we detect by title text content.
      const container = [...document.querySelectorAll('div')].find(el =>
        el.textContent?.includes('New Market Order') &&
        el.querySelectorAll('input').length >= 1 &&
        el.querySelectorAll('button').length >= 1
      );
      if (!container) {
        return JSON.stringify({ success: false, error: 'Order dialog not found after click' });
      }

      // Buy/Sell panel selection.
      // The dialog has two clickable price panels (root_uq). The panel with
      // cursor:pointer is the INACTIVE side — clicking it activates that side.
      // Panel order: [0] = sell (bid), [1] = buy (ask).
      const panels = [...container.querySelectorAll('.root_uq')];
      if (panels.length >= 2) {
        const [sellPanel, buyPanel] = panels;
        const sellActive = getComputedStyle(sellPanel).cursor === 'default';
        const buyActive  = getComputedStyle(buyPanel).cursor  === 'default';

        if (side === 'sell' && !sellActive) {
          sellPanel.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          await new Promise(r => setTimeout(r, 400));
        } else if (side === 'buy' && !buyActive) {
          buyPanel.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          await new Promise(r => setTimeout(r, 400));
        }
      }

      // Set volume — the quantity input has class root_cc (distinct from root_lp on other inputs)
      const volInput = container.querySelector('input.root_cc') || container.querySelector('input');
      if (volInput) {
        volInput.focus();
        const nativeInputSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeInputSetter.call(volInput, String(volume));
        volInput.dispatchEvent(new Event('input', { bubbles: true }));
        volInput.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise(r => setTimeout(r, 200));
      }

      ${stopLoss != null ? `
      // Set Stop Loss price — inputs[5] in the dialog (sibling labeled "USD", after SL section)
      const allInputs = [...container.querySelectorAll('input')];
      const slInput = allInputs[5];
      if (slInput) {
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(slInput, String(${stopLoss}));
        slInput.dispatchEvent(new Event('input', { bubbles: true }));
        slInput.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise(r => setTimeout(r, 150));
      }
      ` : ''}

      ${takeProfit != null ? `
      // Set Take Profit price — inputs[9] in the dialog (sibling labeled "USD", after TP section)
      const allInputsTP = [...container.querySelectorAll('input')];
      const tpInput = allInputsTP[9];
      if (tpInput) {
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(tpInput, String(${takeProfit}));
        tpInput.dispatchEvent(new Event('input', { bubbles: true }));
        tpInput.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise(r => setTimeout(r, 150));
      }
      ` : ''}

      // Submit via "Place order" button
      const placeBtn = [...container.querySelectorAll('button')]
        .find(b => b.textContent?.trim() === 'Place order');
      if (!placeBtn) {
        return JSON.stringify({ success: false, error: 'Place order button not found' });
      }
      placeBtn.click();
      await new Promise(r => setTimeout(r, 600));

      return JSON.stringify({
        success: true,
        side,
        volume,
        type: 'market',
        timestamp: new Date().toISOString(),
      });
    })()
  `, { awaitPromise: true });

  return JSON.parse(result);
}

/**
 * Place a limit order.
 *
 * @param {object} params
 * @param {'buy'|'sell'} params.side
 * @param {number} params.volume
 * @param {number} params.price       Limit price
 * @param {number} [params.stopLoss]
 * @param {number} [params.takeProfit]
 */
export async function placeLimitOrder({ side, volume, price, stopLoss, takeProfit }) {
  const result = await evaluate(`
    (async () => {
      const side = ${JSON.stringify(side)};
      const volume = ${volume};
      const limitPrice = ${price};

      // Open new order dialog
      let dialog = document.querySelector('[class*="new-order"], [class*="newOrder"], [class*="order-dialog"]');
      if (!dialog) {
        const btn = document.querySelector('button[title*="New Order"], [data-cy="new-order-btn"]');
        if (btn) btn.click();
        await new Promise(r => setTimeout(r, 800));
        dialog = document.querySelector('[class*="new-order"], [class*="newOrder"], [class*="order-dialog"]');
      }

      if (!dialog) return JSON.stringify({ success: false, error: 'Order dialog not found' });

      // Switch to "Limit" order type
      const allBtns = Array.from(dialog.querySelectorAll('button, [role="tab"], [role="option"]'));
      const limitBtn = allBtns.find(b => /limit/i.test(b.textContent));
      if (limitBtn) {
        limitBtn.click();
        await new Promise(r => setTimeout(r, 300));
      }

      // Set price
      const priceInput = dialog.querySelector(
        'input[placeholder*="price"], input[placeholder*="Price"], ' +
        '[data-cy="price-input"] input, [class*="price-input"] input'
      );
      if (priceInput) {
        priceInput.value = String(limitPrice);
        priceInput.dispatchEvent(new Event('input', { bubbles: true }));
        priceInput.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise(r => setTimeout(r, 100));
      }

      // Set volume
      const volInput = dialog.querySelector(
        'input[placeholder*="volume"], input[placeholder*="Volume"], ' +
        'input[placeholder*="lot"], [data-cy="volume-input"] input'
      );
      if (volInput) {
        volInput.value = String(volume);
        volInput.dispatchEvent(new Event('input', { bubbles: true }));
        volInput.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise(r => setTimeout(r, 100));
      }

      ${stopLoss != null ? `
      const slInput = dialog.querySelector('[class*="stop-loss"] input, [data-cy="sl-input"] input');
      if (slInput) {
        slInput.value = String(${stopLoss});
        slInput.dispatchEvent(new Event('input', { bubbles: true }));
        slInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ` : ''}

      ${takeProfit != null ? `
      const tpInput = dialog.querySelector('[class*="take-profit"] input, [data-cy="tp-input"] input');
      if (tpInput) {
        tpInput.value = String(${takeProfit});
        tpInput.dispatchEvent(new Event('input', { bubbles: true }));
        tpInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ` : ''}

      // Click the Buy Limit / Sell Limit button
      const btnText = side === 'buy' ? ['buy limit', 'Buy Limit', 'BUY LIMIT', 'Place Buy'] : ['sell limit', 'Sell Limit', 'SELL LIMIT', 'Place Sell'];
      const actionBtn = Array.from(dialog.querySelectorAll('button'))
        .find(b => btnText.some(t => b.textContent?.trim().toLowerCase().includes(t.toLowerCase())));

      if (!actionBtn) {
        return JSON.stringify({ success: false, error: 'Limit order button not found' });
      }

      actionBtn.click();
      await new Promise(r => setTimeout(r, 500));

      return JSON.stringify({
        success: true, side, volume, price: limitPrice, type: 'limit',
        timestamp: new Date().toISOString(),
      });
    })()
  `, { awaitPromise: true });

  return JSON.parse(result);
}

/**
 * Close a specific position by its ID, or close all positions.
 * @param {object} params
 * @param {string|'all'} params.positionId   Position ID or "all"
 */
export async function closePosition({ positionId }) {
  const result = await evaluate(`
    (async () => {
      const targetId = ${JSON.stringify(positionId)};

      if (targetId === 'all') {
        // Click "Close All" button
        const closeAllBtn = document.querySelector(
          'button[title*="Close All"], [data-cy="close-all-btn"], ' +
          '[class*="close-all"]'
        );
        if (closeAllBtn) {
          closeAllBtn.click();
          await new Promise(r => setTimeout(r, 400));

          const confirmBtn = document.querySelector(
            '[class*="confirm"] button, [data-cy="confirm-btn"]'
          );
          if (confirmBtn) confirmBtn.click();
          return JSON.stringify({ success: true, action: 'close_all' });
        }
        return JSON.stringify({ success: false, error: 'Close All button not found' });
      }

      // Find the specific position row and click its close button
      const rows = Array.from(document.querySelectorAll(
        '[class*="position"] tr, [class*="positions"] tr, [data-cy="position-row"]'
      ));

      const targetRow = rows.find(r => r.textContent?.includes(targetId));
      if (!targetRow) {
        return JSON.stringify({ success: false, error: 'Position not found: ' + targetId });
      }

      const closeBtn = targetRow.querySelector(
        'button[title*="Close"], [data-cy="close-position"], [class*="close-btn"]'
      );
      if (!closeBtn) {
        return JSON.stringify({ success: false, error: 'Close button not found in position row' });
      }

      closeBtn.click();
      await new Promise(r => setTimeout(r, 400));

      const confirmBtn = document.querySelector('[class*="confirm"] button, [data-cy="confirm-btn"]');
      if (confirmBtn) confirmBtn.click();

      return JSON.stringify({ success: true, positionId: targetId, action: 'close_position' });
    })()
  `, { awaitPromise: true });

  return JSON.parse(result);
}

/**
 * Cancel a pending order by its ID, or cancel all orders.
 * @param {object} params
 * @param {string|'all'} params.orderId
 */
export async function cancelOrder({ orderId }) {
  const result = await evaluate(`
    (async () => {
      const targetId = ${JSON.stringify(orderId)};

      if (targetId === 'all') {
        const cancelAllBtn = document.querySelector(
          'button[title*="Cancel All"], [data-cy="cancel-all-btn"], [class*="cancel-all"]'
        );
        if (cancelAllBtn) {
          cancelAllBtn.click();
          await new Promise(r => setTimeout(r, 400));
          const confirmBtn = document.querySelector('[class*="confirm"] button');
          if (confirmBtn) confirmBtn.click();
          return JSON.stringify({ success: true, action: 'cancel_all' });
        }
        return JSON.stringify({ success: false, error: 'Cancel All button not found' });
      }

      const rows = Array.from(document.querySelectorAll(
        '[class*="order"] tr, [data-cy="order-row"]'
      ));
      const targetRow = rows.find(r => r.textContent?.includes(targetId));
      if (!targetRow) return JSON.stringify({ success: false, error: 'Order not found: ' + targetId });

      const cancelBtn = targetRow.querySelector(
        'button[title*="Cancel"], [data-cy="cancel-order"], [class*="cancel-btn"]'
      );
      if (!cancelBtn) return JSON.stringify({ success: false, error: 'Cancel button not found' });

      cancelBtn.click();
      await new Promise(r => setTimeout(r, 400));

      const confirmBtn = document.querySelector('[class*="confirm"] button');
      if (confirmBtn) confirmBtn.click();

      return JSON.stringify({ success: true, orderId: targetId });
    })()
  `, { awaitPromise: true });

  return JSON.parse(result);
}

/**
 * Modify an existing position (update SL/TP).
 * @param {object} params
 * @param {string} params.positionId
 * @param {number} [params.stopLoss]
 * @param {number} [params.takeProfit]
 */
export async function modifyPosition({ positionId, stopLoss, takeProfit }) {
  const result = await evaluate(`
    (async () => {
      const targetId = ${JSON.stringify(positionId)};

      const rows = Array.from(document.querySelectorAll(
        '[class*="position"] tr, [class*="positions"] tr, [data-cy="position-row"]'
      ));
      const targetRow = rows.find(r => r.textContent?.includes(targetId));
      if (!targetRow) return JSON.stringify({ success: false, error: 'Position not found: ' + targetId });

      // Double-click or find edit button
      const editBtn = targetRow.querySelector(
        'button[title*="Edit"], button[title*="Modify"], [data-cy="edit-position"], [class*="edit-btn"]'
      );
      if (editBtn) {
        editBtn.click();
      } else {
        targetRow.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
      }

      await new Promise(r => setTimeout(r, 600));

      const dialog = document.querySelector(
        '[class*="modify"], [class*="edit-order"], [class*="position-dialog"]'
      );
      if (!dialog) return JSON.stringify({ success: false, error: 'Modify dialog not found' });

      ${stopLoss != null ? `
      const slInput = dialog.querySelector('[class*="stop-loss"] input, [data-cy="sl-input"] input, input[placeholder*="Stop"]');
      if (slInput) {
        slInput.value = String(${stopLoss});
        slInput.dispatchEvent(new Event('input', { bubbles: true }));
        slInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ` : ''}

      ${takeProfit != null ? `
      const tpInput = dialog.querySelector('[class*="take-profit"] input, [data-cy="tp-input"] input, input[placeholder*="Take"]');
      if (tpInput) {
        tpInput.value = String(${takeProfit});
        tpInput.dispatchEvent(new Event('input', { bubbles: true }));
        tpInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ` : ''}

      await new Promise(r => setTimeout(r, 200));

      const saveBtn = dialog.querySelector(
        'button[type="submit"], button[title*="Save"], button[title*="Modify"], [data-cy="save-btn"]'
      );
      if (saveBtn) saveBtn.click();

      return JSON.stringify({
        success: true,
        positionId: targetId,
        ${stopLoss != null ? `stopLoss: ${stopLoss},` : ''}
        ${takeProfit != null ? `takeProfit: ${takeProfit},` : ''}
        action: 'modify',
      });
    })()
  `, { awaitPromise: true });

  return JSON.parse(result);
}
