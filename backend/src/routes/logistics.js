import express from 'express';
import * as logisticsService from '../services/logistics.js';

const router = express.Router();

/**
 * GET /api/logistics/active-routes
 * Get active delivery routes
 */
router.get('/active-routes', async (req, res) => {
  try {
    const routes = await logisticsService.getActiveRoutes();
    res.json(routes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/logistics/orders
 * Create new delivery order
 */
router.post('/orders', async (req, res) => {
  try {
    const { pos_ticket_id, destination, items } = req.body;
    const order = await logisticsService.createDeliveryOrder(pos_ticket_id, destination, items);
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PATCH /api/logistics/orders/:id/status
 * Update delivery order status
 */
router.patch('/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, ...updates } = req.body;
    const order = await logisticsService.updateDeliveryStatus(id, status, updates);
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
