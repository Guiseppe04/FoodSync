import express from 'express';
import * as inventoryService from '../services/inventory.js';

const router = express.Router();

/**
 * GET /api/inventory/alerts
 * Get active inventory alerts
 */
router.get('/alerts', async (req, res) => {
  try {
    const alerts = await inventoryService.getActiveAlerts();
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/inventory/low-stock
 * Get low stock products
 */
router.get('/low-stock', async (req, res) => {
  try {
    const products = await inventoryService.getLowStockProducts();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
