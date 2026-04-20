import { LogOrder, LogDriver, LogVehicle, SyncLog } from '../models/index.js';
import { Op } from 'sequelize';

/**
 * Sync delivery order status
 */
export const syncDeliveryStatus = async () => {
  const startTime = Date.now();

  try {
    // Get all pending and in-transit orders
    const orders = await LogOrder.findAll({
      where: {
        delivery_status: {
          [Op.in]: ['pending', 'assigned', 'in_transit']
        }
      },
      include: [
        { model: LogDriver },
        { model: LogVehicle }
      ]
    });

    await SyncLog.create({
      source_system: 'logistics',
      operation: 'SELECT',
      target_table: 'log_orders',
      sync_timestamp: new Date(),
      status: 'SUCCESS',
      records_processed: orders.length,
      duration_ms: Date.now() - startTime
    });

    console.log(` Synced ${orders.length} logistics orders`);
    return orders;
  } catch (error) {
    await SyncLog.create({
      source_system: 'logistics',
      operation: 'SELECT',
      target_table: 'log_orders',
      sync_timestamp: new Date(),
      status: 'FAILED',
      error_message: error.message,
      duration_ms: Date.now() - startTime
    });
    throw error;
  }
};

/**
 * Get active delivery routes
 */
export const getActiveRoutes = async () => {
  return await LogOrder.findAll({
    where: {
      delivery_status: {
        [Op.in]: ['assigned', 'in_transit']
      }
    },
    include: [
      { model: LogDriver },
      { model: LogVehicle }
    ],
    order: [['scheduled_date', 'ASC']]
  });
};

/**
 * Create new delivery order from POS
 */
export const createDeliveryOrder = async (posTicketId, destination, items) => {
  try {
    const order = await LogOrder.create({
      order_number: `ORD-${Date.now()}`,
      pos_ticket_id: posTicketId,
      destination_address: destination,
      order_items: items,
      delivery_status: 'pending'
    });

    console.log(` Created delivery order ${order.order_number}`);
    return order;
  } catch (error) {
    console.error('Error creating delivery order:', error);
    throw error;
  }
};

/**
 * Update delivery status
 */
export const updateDeliveryStatus = async (orderId, status, updates = {}) => {
  try {
    const order = await LogOrder.findByPk(orderId);
    if (!order) throw new Error('Order not found');

    order.delivery_status = status;
    if (status === 'delivered') {
      order.delivered_at = new Date();
    }
    
    Object.assign(order, updates);
    await order.save();

    console.log(` Updated order ${order.order_number} to ${status}`);
    return order;
  } catch (error) {
    console.error('Error updating delivery status:', error);
    throw error;
  }
};
