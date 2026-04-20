import express from 'express';
import * as salesService from '../services/sales.js';

const router = express.Router();

/**
 * GET /api/sales/today
 * Get today's sales summary
 */
router.get('/today', async (req, res) => {
  try {
    const summary = await salesService.getTodaysSales();
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
