import express from 'express';
import salesRouter from './sales.js';
import inventoryRouter from './inventory.js';
import logisticsRouter from './logistics.js';
import paymentsRouter from './payments.js';
import analyticsRouter from './analytics.js';

const router = express.Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'API healthy', timestamp: new Date().toISOString() });
});

// Route grouping
router.use('/sales', salesRouter);
router.use('/inventory', inventoryRouter);
router.use('/logistics', logisticsRouter);
router.use('/payments', paymentsRouter);
router.use('/analytics', analyticsRouter);

export default router;
