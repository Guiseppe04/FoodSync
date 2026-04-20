import express from 'express';
import { AnalyticsDailySummary } from '../models/index.js';
import { Op } from 'sequelize';

const router = express.Router();

/**
 * GET /api/analytics/daily
 * Get daily analytics for a date range
 */
router.get('/daily', async (req, res) => {
  try {
    const { from, to } = req.query;
    
    const where = {};
    if (from && to) {
      where.summary_date = {
        [Op.between]: [new Date(from), new Date(to)]
      };
    } else {
      // Default: last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      where.summary_date = {
        [Op.gte]: thirtyDaysAgo
      };
    }

    const data = await AnalyticsDailySummary.findAll({
      where,
      order: [['summary_date', 'DESC']]
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/analytics/summary
 * Get overall summary
 */
router.get('/summary', async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const data = await AnalyticsDailySummary.findAll({
      where: {
        summary_date: {
          [Op.gte]: sevenDaysAgo
        }
      }
    });

    const summary = {
      total_sales: data.reduce((sum, d) => sum + (parseFloat(d.total_sales) || 0), 0),
      total_transactions: data.reduce((sum, d) => sum + (d.total_transactions || 0), 0),
      average_daily_sales: data.length > 0 ? data.reduce((sum, d) => sum + (parseFloat(d.total_sales) || 0), 0) / data.length : 0,
      period: '7_days'
    };

    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
