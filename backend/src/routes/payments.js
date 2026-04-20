import express from 'express';
import * as paymentsService from '../services/payments.js';

const router = express.Router();

/**
 * POST /api/payments/webhook
 * PayMongo webhook handler
 */
router.post('/webhook', async (req, res) => {
  try {
    const event = req.body;
    
    if (event.type === 'charge.paid') {
      const chargeId = event.data.id;
      const paymentIntentId = event.data.attributes.payment_intent_id;
      
      await paymentsService.updatePaymentStatus(paymentIntentId, 'succeeded', {
        charge_id: chargeId,
        webhook_received_at: new Date()
      });
    }
    
    if (event.type === 'charge.failed') {
      const paymentIntentId = event.data.attributes.payment_intent_id;
      
      await paymentsService.updatePaymentStatus(paymentIntentId, 'failed', {
        webhook_received_at: new Date(),
        failed_reason: event.data.attributes.failure_reason
      });
    }

    res.json({ status: 'received' });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/payments/record
 * Record a new payment transaction
 */
router.post('/record', async (req, res) => {
  try {
    const payment = await paymentsService.recordPayment(req.body);
    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
