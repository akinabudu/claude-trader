import { z } from 'zod';
import {
  placeMarketOrder,
  placeLimitOrder,
  closePosition,
  cancelOrder,
  modifyPosition,
} from '../core/orders.js';

export function registerOrderTools(server) {
  server.tool(
    'ct_market_order',
    'Place a market buy or sell order',
    {
      side: z.enum(['buy', 'sell']).describe('Order direction'),
      volume: z.number().positive().describe('Lot size, e.g. 0.01, 0.1, 1.0'),
      stop_loss: z.number().optional().describe('Stop loss price level'),
      take_profit: z.number().optional().describe('Take profit price level'),
    },
    async ({ side, volume, stop_loss, take_profit }) => {
      const result = await placeMarketOrder({
        side,
        volume,
        stopLoss: stop_loss,
        takeProfit: take_profit,
      });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_limit_order',
    'Place a limit buy or sell order at a specific price',
    {
      side: z.enum(['buy', 'sell']).describe('Order direction'),
      volume: z.number().positive().describe('Lot size, e.g. 0.01, 0.1, 1.0'),
      price: z.number().positive().describe('Limit price'),
      stop_loss: z.number().optional().describe('Stop loss price level'),
      take_profit: z.number().optional().describe('Take profit price level'),
    },
    async ({ side, volume, price, stop_loss, take_profit }) => {
      const result = await placeLimitOrder({
        side,
        volume,
        price,
        stopLoss: stop_loss,
        takeProfit: take_profit,
      });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_close_position',
    'Close an open position by its ID, or pass "all" to close all positions',
    {
      position_id: z.string().describe('Position ID from ct_positions output, or "all" to close all'),
    },
    async ({ position_id }) => {
      const result = await closePosition({ positionId: position_id });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_cancel_order',
    'Cancel a pending order by its ID, or pass "all" to cancel all pending orders',
    {
      order_id: z.string().describe('Order ID from ct_orders output, or "all" to cancel all'),
    },
    async ({ order_id }) => {
      const result = await cancelOrder({ orderId: order_id });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    'ct_modify_position',
    'Modify an existing position\'s stop loss and/or take profit levels',
    {
      position_id: z.string().describe('Position ID from ct_positions output'),
      stop_loss: z.number().optional().describe('New stop loss price level'),
      take_profit: z.number().optional().describe('New take profit price level'),
    },
    async ({ position_id, stop_loss, take_profit }) => {
      const result = await modifyPosition({
        positionId: position_id,
        stopLoss: stop_loss,
        takeProfit: take_profit,
      });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );
}
