import { InvProduct, InvAlert, SyncLog } from '../models/index.js';
import sequelize from '../config/database.js';

/**
 * Sync inventory levels and check for alerts
 */
export const syncInventoryLevels = async () => {
  const startTime = Date.now();

  try {
    // Get all products
    const products = await InvProduct.findAll();
    let alertsCreated = 0;

    for (const product of products) {
      const alerts = [];

      // Check for low stock
      if (product.current_quantity <= product.minimum_quantity && product.current_quantity > 0) {
        alerts.push({
          product_id: product.id,
          alert_type: 'low_stock',
          current_level: product.current_quantity,
          threshold_level: product.minimum_quantity,
          priority: 'high',
          status: 'active'
        });
      }

      // Check for out of stock
      if (product.current_quantity === 0) {
        alerts.push({
          product_id: product.id,
          alert_type: 'out_of_stock',
          current_level: 0,
          threshold_level: product.minimum_quantity,
          priority: 'critical',
          status: 'active'
        });
      }

      // Check for overstock
      if (product.current_quantity > product.maximum_quantity) {
        alerts.push({
          product_id: product.id,
          alert_type: 'overstock',
          current_level: product.current_quantity,
          threshold_level: product.maximum_quantity,
          priority: 'low',
          status: 'active'
        });
      }

      // Create new alerts
      for (const alert of alerts) {
        // Check if alert already exists
        const existingAlert = await InvAlert.findOne({
          where: {
            product_id: product.id,
            alert_type: alert.alert_type,
            status: 'active'
          }
        });

        if (!existingAlert) {
          await InvAlert.create(alert);
          alertsCreated++;
        }
      }
    }

    await SyncLog.create({
      source_system: 'inventory',
      operation: 'SELECT',
      target_table: 'inv_products',
      sync_timestamp: new Date(),
      status: 'SUCCESS',
      records_processed: products.length,
      duration_ms: Date.now() - startTime
    });

    console.log(` Synced ${products.length} products, created ${alertsCreated} alerts`);
  } catch (error) {
    await SyncLog.create({
      source_system: 'inventory',
      operation: 'SELECT',
      target_table: 'inv_products',
      sync_timestamp: new Date(),
      status: 'FAILED',
      error_message: error.message,
      duration_ms: Date.now() - startTime
    });
    throw error;
  }
};

/**
 * Get active inventory alerts
 */
export const getActiveAlerts = async () => {
  return await InvAlert.findAll({
    where: { status: 'active' },
    include: [{ model: InvProduct }],
    order: [['priority', 'DESC'], ['created_at', 'DESC']]
  });
};

/**
 * Get low stock products
 */
export const getLowStockProducts = async () => {
  return await InvProduct.findAll({
    where: sequelize.where(
      sequelize.col('current_quantity'),
      sequelize.Op.lte,
      sequelize.col('minimum_quantity')
    ),
    order: [['current_quantity', 'ASC']]
  });
};
