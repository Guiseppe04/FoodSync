import {
  PosTransaction,
  PosTicket,
  AnalyticsDailySummary,
  SyncLog
} from '../models/index.js';
import sequelize from '../config/database.js';
import { Op } from 'sequelize';

/**
 * Sync new transactions from POS system
 * Reads from pos_transactions and aggregates daily sales
 */
export const syncNewTransactions = async () => {
  const startTime = Date.now();
  
  try {
    // Get last sync time
    const lastSync = await SyncLog.findOne({
      where: { source_system: 'floreantpos', operation: 'SELECT' },
      order: [['sync_timestamp', 'DESC']],
      limit: 1
    });

    const fromTime = lastSync ? new Date(lastSync.sync_timestamp) : new Date(Date.now() - 5 * 60000);
    const toTime = new Date();

    // Fetch new transactions
    const newTransactions = await PosTransaction.findAll({
      where: {
        transaction_time: {
          [Op.between]: [fromTime, toTime]
        }
      },
      include: [{ model: PosTicket }]
    });

    // Log the sync
    await SyncLog.create({
      source_system: 'floreantpos',
      operation: 'SELECT',
      target_table: 'pos_transactions',
      sync_timestamp: new Date(),
      status: 'SUCCESS',
      records_processed: newTransactions.length,
      duration_ms: Date.now() - startTime
    });

    if (newTransactions.length > 0) {
      console.log(` Synced ${newTransactions.length} new transactions`);
    }

    return newTransactions;
  } catch (error) {
    await SyncLog.create({
      source_system: 'floreantpos',
      operation: 'SELECT',
      target_table: 'pos_transactions',
      sync_timestamp: new Date(),
      status: 'FAILED',
      error_message: error.message,
      duration_ms: Date.now() - startTime
    });
    throw error;
  }
};

/**
 * Generate daily summary of sales
 */
export const generateDailySummary = async () => {
  const startTime = Date.now();

  try {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dateStr = yesterday.toISOString().split('T')[0];

    // Query transactions for the day
    const result = await sequelize.query(`
      SELECT 
        DATE(pt.transaction_time) as date,
        COUNT(DISTINCT pt.id) as total_transactions,
        SUM(pt.total_amount) as total_sales,
        SUM(pt.discount_amount) as total_discount,
        SUM(pt.tax_amount) as total_tax,
        SUM(CASE WHEN pt.payment_method = 'cash' THEN pt.total_amount ELSE 0 END) as cash_sales,
        SUM(CASE WHEN pt.payment_method = 'credit_card' THEN pt.total_amount ELSE 0 END) as card_sales,
        SUM(CASE WHEN pt.payment_method = 'gcash' THEN pt.total_amount ELSE 0 END) as gcash_sales,
        SUM(CASE WHEN pt.payment_method = 'maya' THEN pt.total_amount ELSE 0 END) as maya_sales,
        COUNT(DISTINCT pt.ticket_id) as customer_count,
        AVG(pt.total_amount) as average_ticket_value
      FROM pos_transactions pt
      WHERE DATE(pt.transaction_time) = ?
        AND pt.status = 'completed'
      GROUP BY DATE(pt.transaction_time)
    `, {
      replacements: [dateStr],
      type: sequelize.QueryTypes.SELECT
    });

    if (result.length > 0) {
      const data = result[0];
      
      // Payment breakdown JSON
      const paymentBreakdown = {
        cash: data.cash_sales || 0,
        card: data.card_sales || 0,
        gcash: data.gcash_sales || 0,
        maya: data.maya_sales || 0
      };

      // Get top selling items
      const topItems = await sequelize.query(`
        SELECT 
          pmi.item_name,
          SUM(pti.quantity) as total_quantity,
          SUM(pti.total_price) as total_revenue
        FROM pos_ticket_items pti
        JOIN pos_menu_items pmi ON pti.menu_item_id = pmi.id
        JOIN pos_tickets pt ON pti.ticket_id = pt.id
        WHERE DATE(pt.create_date) = ?
        GROUP BY pmi.item_name
        ORDER BY total_revenue DESC
        LIMIT 5
      `, {
        replacements: [dateStr],
        type: sequelize.QueryTypes.SELECT
      });

      // Create or update daily summary
      await AnalyticsDailySummary.upsert({
        summary_date: yesterday,
        day_of_week: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][yesterday.getDay()],
        total_transactions: data.total_transactions || 0,
        total_sales: data.total_sales || 0,
        total_discount: data.total_discount || 0,
        total_tax: data.total_tax || 0,
        payment_breakdown: paymentBreakdown,
        top_items: topItems,
        customer_count: data.customer_count || 0,
        average_ticket_value: data.average_ticket_value || 0,
        cash_sales: data.cash_sales || 0,
        card_sales: data.card_sales || 0,
        gcash_sales: data.gcash_sales || 0,
        maya_sales: data.maya_sales || 0
      });

      console.log(` Generated daily summary for ${dateStr}`);
    }

    await SyncLog.create({
      source_system: 'floreantpos',
      operation: 'INSERT',
      target_table: 'analytics_daily_summary',
      sync_timestamp: new Date(),
      status: 'SUCCESS',
      duration_ms: Date.now() - startTime
    });
  } catch (error) {
    console.error('Error generating daily summary:', error);
    await SyncLog.create({
      source_system: 'floreantpos',
      operation: 'INSERT',
      target_table: 'analytics_daily_summary',
      sync_timestamp: new Date(),
      status: 'FAILED',
      error_message: error.message,
      duration_ms: Date.now() - startTime
    });
  }
};

/**
 * Get today's sales summary
 */
export const getTodaysSales = async () => {
  const today = new Date().toISOString().split('T')[0];
  
  const result = await sequelize.query(`
    SELECT 
      COUNT(DISTINCT pt.id) as total_transactions,
      SUM(pt.total_amount) as total_sales,
      SUM(pt.discount_amount) as total_discount,
      SUM(pt.tax_amount) as total_tax,
      SUM(CASE WHEN pt.payment_method = 'cash' THEN pt.total_amount ELSE 0 END) as cash_sales,
      SUM(CASE WHEN pt.payment_method = 'credit_card' THEN pt.total_amount ELSE 0 END) as card_sales,
      SUM(CASE WHEN pt.payment_method = 'gcash' THEN pt.total_amount ELSE 0 END) as gcash_sales,
      SUM(CASE WHEN pt.payment_method = 'maya' THEN pt.total_amount ELSE 0 END) as maya_sales
    FROM pos_transactions pt
    WHERE DATE(pt.transaction_time) = ?
      AND pt.status = 'completed'
  `, {
    replacements: [today],
    type: sequelize.QueryTypes.SELECT
  });

  return result[0] || {};
};
