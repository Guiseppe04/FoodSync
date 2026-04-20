import { PayTransaction, SyncLog } from '../models/index.js';
import { Op } from 'sequelize';

/**
 * Check for pending payment status
 */
export const checkPendingPayments = async () => {
  const startTime = Date.now();

  try {
    // Get pending transactions
    const pending = await PayTransaction.findAll({
      where: { status: 'pending' },
      limit: 100
    });

    // In production, would call PayMongo API to check status
    // For now, just log
    if (pending.length > 0) {
      console.log(` Checking ${pending.length} pending payments`);
    }

    await SyncLog.create({
      source_system: 'paymongo',
      operation: 'SELECT',
      target_table: 'pay_transactions',
      sync_timestamp: new Date(),
      status: 'SUCCESS',
      records_processed: pending.length,
      duration_ms: Date.now() - startTime
    });

    return pending;
  } catch (error) {
    await SyncLog.create({
      source_system: 'paymongo',
      operation: 'SELECT',
      target_table: 'pay_transactions',
      sync_timestamp: new Date(),
      status: 'FAILED',
      error_message: error.message,
      duration_ms: Date.now() - startTime
    });
    throw error;
  }
};

/**
 * Record payment transaction
 */
export const recordPayment = async (paymentData) => {
  try {
    const payment = await PayTransaction.create({
      payment_intent_id: paymentData.payment_intent_id,
      source_id: paymentData.source_id,
      amount: paymentData.amount,
      currency: paymentData.currency || 'PHP',
      status: paymentData.status || 'pending',
      payment_method: paymentData.payment_method,
      reference_number: paymentData.reference_number,
      pos_transaction_id: paymentData.pos_transaction_id,
      customer_email: paymentData.customer_email,
      customer_phone: paymentData.customer_phone,
      description: paymentData.description,
      metadata: paymentData.metadata
    });

    console.log(` Recorded payment ${payment.payment_intent_id}`);
    return payment;
  } catch (error) {
    console.error('Error recording payment:', error);
    throw error;
  }
};

/**
 * Update payment status (typically via webhook)
 */
export const updatePaymentStatus = async (paymentIntentId, status, updates = {}) => {
  try {
    const payment = await PayTransaction.findOne({
      where: { payment_intent_id: paymentIntentId }
    });

    if (!payment) {
      console.warn(`Payment intent not found: ${paymentIntentId}`);
      return null;
    }

    payment.status = status;
    if (status === 'succeeded') {
      payment.settled_at = new Date();
      payment.amount_paid = payment.amount;
    }
    
    Object.assign(payment, updates);
    await payment.save();

    console.log(` Updated payment ${paymentIntentId} to ${status}`);
    return payment;
  } catch (error) {
    console.error('Error updating payment status:', error);
    throw error;
  }
};

/**
 * Get payment summary for dashboard
 */
export const getPaymentSummary = async (days = 7) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const payments = await PayTransaction.findAll({
    where: {
      created_at: {
        [Op.gte]: startDate
      }
    },
    attributes: [
      'status',
      'payment_method',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      [sequelize.fn('SUM', sequelize.col('amount')), 'total']
    ],
    group: ['status', 'payment_method'],
    raw: true
  });

  return payments;
};
