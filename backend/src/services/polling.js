import cron from 'node-cron';
import * as salesService from './sales.js';
import * as inventoryService from './inventory.js';
import * as logisticsService from './logistics.js';
import * as paymentsService from './payments.js';

let cronJobs = [];

export const startPollingServices = () => {
  console.log(' Starting polling services...');

  // Poll POS Sales (every 30 seconds)
  if (cronJobs.some(job => job.name === 'sales')) return;
  
  cronJobs.push({
    name: 'sales',
    job: cron.schedule(`*/${process.env.POLL_POS_INTERVAL || 30} * * * * *`, async () => {
      try {
        await salesService.syncNewTransactions();
      } catch (error) {
        console.error(' Sales sync error:', error.message);
      }
    })
  });
  console.log(` Sales polling: every ${process.env.POLL_POS_INTERVAL || 30}s`);

  // Poll Inventory (every 2 minutes)
  cronJobs.push({
    name: 'inventory',
    job: cron.schedule(`*/${process.env.POLL_INVENTORY_INTERVAL || 120} * * * * *`, async () => {
      try {
        await inventoryService.syncInventoryLevels();
      } catch (error) {
        console.error(' Inventory sync error:', error.message);
      }
    })
  });
  console.log(` Inventory polling: every ${process.env.POLL_INVENTORY_INTERVAL || 120}s`);

  // Poll Logistics (every 5 minutes)
  cronJobs.push({
    name: 'logistics',
    job: cron.schedule(`*/${process.env.POLL_LOGISTICS_INTERVAL || 300} * * * * *`, async () => {
      try {
        await logisticsService.syncDeliveryStatus();
      } catch (error) {
        console.error(' Logistics sync error:', error.message);
      }
    })
  });
  console.log(` Logistics polling: every ${process.env.POLL_LOGISTICS_INTERVAL || 300}s`);

  // Poll Payment Status (every 60 seconds)
  cronJobs.push({
    name: 'payments',
    job: cron.schedule(`*/${process.env.POLL_PAYMENT_INTERVAL || 60} * * * * *`, async () => {
      try {
        await paymentsService.checkPendingPayments();
      } catch (error) {
        console.error(' Payment sync error:', error.message);
      }
    })
  });
  console.log(` Payment polling: every ${process.env.POLL_PAYMENT_INTERVAL || 60}s`);

  // Daily analytics summary (at 11:59 PM)
  cronJobs.push({
    name: 'daily_analytics',
    job: cron.schedule('59 23 * * *', async () => {
      try {
        await salesService.generateDailySummary();
      } catch (error) {
        console.error(' Daily analytics error:', error.message);
      }
    })
  });
  console.log(' Daily analytics: 11:59 PM');
};

export const stopPollingServices = () => {
  cronJobs.forEach(({ job }) => job.stop());
  cronJobs = [];
  console.log('⏹️  Polling services stopped');
};
