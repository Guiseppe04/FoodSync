# FoodSync Integration - Complete Implementation Guide

## Project Overview

FoodSync consolidates three legacy systems into a unified Node.js/React platform:
- **floreantpos** - Point of Sale system (Hibernate/Derby)
- **php-inventory-management-system** - Inventory management (PHP/MySQL)
- **peace_logistix** - Logistics & delivery tracking (PHP/MySQL)

**Architecture**: Unified MySQL database → Node.js Express API → React dashboard

---

## Phase 1: Database Setup ✅

### Step 1.1: Create Unified MySQL Database

```bash
# Connect to MySQL
mysql -u root -p

# Run the schema file
SOURCE /path/to/foodsync_unified_schema.sql;
```

This creates:
- **foodsync** database
- All unified tables with proper relationships
- Three database users:
  - `foodsync_reader` (SELECT only for Node.js dashboard)
  - `foodsync_sync` (SELECT, INSERT, UPDATE for sync service)
  - `foodsync_admin` (Full access for management)

### Step 1.2: Verify Database

```sql
USE foodsync;
SHOW TABLES;
-- Should show ~40 tables with prefixes: pos_, inv_, log_, pay_, analytics_, sys_, user_
```

### Step 1.3: Configure Database Users

Update passwords in `.env`:
```
DB_USER=foodsync_sync
DB_PASSWORD=your_secure_password
```

**Security Note**: Change default passwords before production deployment.

---

## Phase 2: Node.js Backend Setup ✅

### Step 2.1: Install Dependencies

```bash
cd FoodSync/backend

# Install Node.js 18+ first
npm install
```

### Step 2.2: Configure Environment

```bash
# Copy and edit .env
cp .env.example .env

# Edit with your database credentials
nano .env
```

Key settings:
```
DB_HOST=localhost
DB_USER=foodsync_sync
DB_PASSWORD=sync_password_change_me
DB_NAME=foodsync
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
PAYMONGO_PUBLIC_KEY=<your-key>
PAYMONGO_SECRET_KEY=<your-key>
```

### Step 2.3: Start Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Expected output:
```
✓ Database connection established
✓ Database models synced
✓ Server running on port 3000
✓ Sales polling: every 30s
✓ Inventory polling: every 120s
✓ Logistics polling: every 300s
✓ Payment polling: every 60s
✓ Daily analytics: 11:59 PM
```

### Step 2.4: Test API Endpoints

```bash
# Health check
curl http://localhost:3000/api/health

# Today's sales
curl http://localhost:3000/api/sales/today

# Inventory alerts
curl http://localhost:3000/api/inventory/alerts

# Active routes
curl http://localhost:3000/api/logistics/active-routes

# Analytics
curl http://localhost:3000/api/analytics/summary
```

---

## Phase 3: Data Migration from Legacy Systems

### Step 3.1: Migrate from floreantpos (Derby → MySQL)

Option A: Direct export (if using MySQL compatibility mode)
```bash
# Connect to floreantpos Derby database and export to SQL
# Then import to foodsync pos_* tables
```

Option B: Using custom migration script
```javascript
// backend/src/scripts/migrate-floreantpos.js
// Exports transactions from Derby to foodsync MySQL
```

### Step 3.2: Migrate from php-inventory

```bash
# Export from existing store database
mysqldump -u root -p store > backup_inventory.sql

# Import to foodsync with table prefix mapping
mysql -u root -p foodsync < scripts/migrate_inventory.sql
```

### Step 3.3: Migrate from peace_logistix

```bash
# Similar process for logistics
mysqldump -u root -p logistics > backup_logistics.sql

mysql -u root -p foodsync < scripts/migrate_logistics.sql
```

---

## Phase 4: React Frontend Integration ✅

### Step 4.1: Install Frontend Dependencies

```bash
cd FoodSync/client

npm install
```

### Step 4.2: Configure API Base URL

Update `src/app/context/RetailContext.jsx` or create `.env`:
```
VITE_API_URL=http://localhost:3000/api
```

### Step 4.3: Add Integrated Pages

The following pages have been created and integrated:
- `DashboardIntegrated.jsx` - Sales overview with real-time charts
- `InventoryIntegrated.jsx` - Stock levels and alerts
- `LogisticsIntegrated.jsx` - Delivery tracking
- `PaymentsIntegrated.jsx` - Transaction history

### Step 4.4: Update Routes

In `src/app/routes.jsx`:
```jsx
import DashboardIntegrated from './pages/DashboardIntegrated';
import InventoryIntegrated from './pages/InventoryIntegrated';
import LogisticsIntegrated from './pages/LogisticsIntegrated';
import PaymentsIntegrated from './pages/PaymentsIntegrated';

export const routes = [
  { path: '/dashboard', element: <DashboardIntegrated /> },
  { path: '/inventory', element: <InventoryIntegrated /> },
  { path: '/logistics', element: <LogisticsIntegrated /> },
  { path: '/payments', element: <PaymentsIntegrated /> },
  // ... existing routes
];
```

### Step 4.5: Start Frontend

```bash
npm run dev
# Vite server runs on http://localhost:5173
```

---

## Phase 5: PayMongo Integration

### Step 5.1: Get PayMongo Credentials

1. Sign up at https://paymongo.com
2. Get API keys from Dashboard
3. Add to `.env`:
```
PAYMONGO_PUBLIC_KEY=pk_test_xxxxx
PAYMONGO_SECRET_KEY=sk_test_xxxxx
PAYMONGO_WEBHOOK_SECRET=whsk_xxxxx
```

### Step 5.2: Webhook Configuration

1. In PayMongo Dashboard, set webhook URL:
```
https://your-domain.com/api/payments/webhook
```

2. Events to subscribe:
   - `charge.paid`
   - `charge.failed`
   - `charge.expired`

### Step 5.3: Payment Flow

**Frontend (POS System):**
```javascript
// When cashier selects "Pay via Card/GCash"
const response = await fetch('/api/payments/create-intent', {
  method: 'POST',
  body: JSON.stringify({
    amount: 2500,
    currency: 'PHP',
    payment_method: 'gcash'
  })
});
const { checkout_url } = await response.json();
// Redirect customer to checkout_url
```

**Backend:**
```javascript
// Receives webhook when payment completes
POST /api/payments/webhook
{
  "type": "charge.paid",
  "data": {
    "id": "charge_xyz",
    "attributes": {
      "payment_intent_id": "pi_123"
    }
  }
}
// Webhook handler updates payment status and triggers order confirmation
```

---

## Phase 6: System Polling & Sync

### Background Services Running:

1. **Sales Polling** (every 30s)
   - Reads new transactions from `pos_transactions`
   - Creates entries in analytics tables
   - Updates dashboard in real-time

2. **Inventory Sync** (every 2 minutes)
   - Checks stock levels
   - Creates alerts for low/out-of-stock items
   - Trigger notifications

3. **Logistics Tracking** (every 5 minutes)
   - Updates delivery order status
   - Reads GPS coordinates (if available)
   - Notifies dashboard of route updates

4. **Payment Status Check** (every 1 minute)
   - Polls pending payment transactions
   - Updates via PayMongo API
   - Confirms completed payments

5. **Daily Analytics** (11:59 PM)
   - Aggregates day's transactions
   - Calculates metrics (avg ticket, payment breakdown, etc.)
   - Creates historical records

### Sync Logs

All sync operations are logged in `sys_sync_logs` table for audit trail:
```sql
SELECT * FROM sys_sync_logs 
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
ORDER BY created_at DESC;
```

---

## HCI (Human-Computer Interaction) Features

### Dashboard Design Principles

1. **Clear Visual Hierarchy**
   - Large KPI numbers for key metrics
   - Color coding: Red=Alert, Yellow=Warning, Green=OK
   - Icons for quick recognition

2. **Real-Time Updates**
   - Charts refresh automatically
   - Alerts appear immediately
   - WebSocket-ready for sub-second updates (future enhancement)

3. **Minimal Clicks to Critical Info**
   - Dashboard shows top 4 metrics at a glance
   - Inventory alerts sorted by priority
   - Active deliveries highlighted

4. **Responsive Layout**
   - Works on desktop (1920px), tablet (768px), mobile (375px)
   - Touch-friendly buttons (min 44px)
   - Readable on all screen sizes

5. **Accessibility**
   - Semantic HTML
   - ARIA labels for icons
   - Color + text for status indicators
   - Keyboard navigation support

---

## Monitoring & Troubleshooting

### Common Issues

**Issue 1: Database Connection Failed**
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
Solution:
```bash
# Check MySQL is running
sudo service mysql status

# Verify credentials in .env
# Check if user can connect
mysql -h localhost -u foodsync_sync -p
```

**Issue 2: Polling Service Not Running**
```
Check: console logs should show "✓ Sales polling: every 30s"
If missing: restart backend with `npm run dev`
```

**Issue 3: Dashboard Not Showing Data**
```
1. Verify backend is running: curl http://localhost:3000/api/health
2. Check CORS settings in .env: CORS_ORIGIN=http://localhost:5173
3. Check browser console for errors
4. Verify database has test data
```

### Debug Mode

Enable verbose logging:
```
NODE_ENV=development LOG_LEVEL=debug npm run dev
```

### Health Checks

```bash
# Check backend
curl http://localhost:3000/api/health

# Check database
mysql -u foodsync_sync -p foodsync -e "SELECT COUNT(*) as table_count FROM information_schema.tables WHERE table_schema='foodsync';"

# Check sync logs
mysql -u foodsync_sync -p foodsync -e "SELECT * FROM sys_sync_logs ORDER BY created_at DESC LIMIT 10;"
```

---

## Deployment Checklist

### Pre-Production

- [ ] Change all database passwords
- [ ] Configure production MySQL server (optimized for concurrent connections)
- [ ] Set up SSL/TLS certificates
- [ ] Configure PayMongo production keys
- [ ] Test all payment flows end-to-end
- [ ] Load test with simulated concurrent users
- [ ] Set up database backups (daily snapshots)
- [ ] Configure monitoring (PM2, New Relic, or equivalent)
- [ ] Set up error logging (Sentry, LogRocket, etc.)

### Production Environment

```bash
# Use process manager (PM2)
npm install -g pm2

# Start backend
pm2 start src/index.js --name "foodsync-api"

# Logs
pm2 logs foodsync-api

# Restart
pm2 restart foodsync-api
```

Frontend: Use a web server (Nginx, Apache) to serve built React app:
```bash
npm run build
# Deploy dist/ folder to web server
```

### Monitoring Setup

1. **Database Monitoring**
   - Track slow queries
   - Monitor disk space
   - Alert on connection limits

2. **API Monitoring**
   - Response time (target < 200ms)
   - Error rates (target < 0.1%)
   - Uptime (target 99.9%)

3. **Dashboard Monitoring**
   - Page load time (target < 3s)
   - Core Web Vitals
   - User session analytics

---

## API Documentation

### Endpoints

#### Sales API
- `GET /api/sales/today` - Today's sales summary
- `GET /api/analytics/daily` - Daily analytics by date range
- `GET /api/analytics/summary` - 7-day summary

#### Inventory API
- `GET /api/inventory/alerts` - Active alerts
- `GET /api/inventory/low-stock` - Low stock products

#### Logistics API
- `GET /api/logistics/active-routes` - Active deliveries
- `POST /api/logistics/orders` - Create delivery order
- `PATCH /api/logistics/orders/:id/status` - Update status

#### Payments API
- `POST /api/payments/webhook` - PayMongo webhook handler
- `POST /api/payments/record` - Record payment transaction

---

## Support & Maintenance

### Backup & Recovery

```bash
# Daily backup
mysqldump -u foodsync_admin -p foodsync > backup_$(date +%Y%m%d).sql

# Restore
mysql -u foodsync_admin -p foodsync < backup_20240420.sql
```

### Performance Optimization

1. Add database indexes for frequently queried fields
2. Implement caching for dashboard queries (Redis)
3. Optimize API response payloads
4. Use CDN for static assets

### Future Enhancements

- [ ] WebSocket support for real-time updates (no polling)
- [ ] Mobile app (React Native)
- [ ] Predictive analytics (inventory forecasting)
- [ ] Multi-location support
- [ ] Advanced reporting & exports
- [ ] Integration with more payment providers

---

## Contact & Support

For issues or questions:
1. Check troubleshooting section above
2. Review sync logs: `sys_sync_logs` table
3. Check backend logs: `npm run dev` console output
4. Database schema: `foodsync_unified_schema.sql`

---

## Timeline Summary

| Phase | Component | Status | Timeline |
|-------|-----------|--------|----------|
| 1 | Database Schema | ✅ Complete | Day 1 |
| 2 | Backend API | ✅ Complete | Day 2-3 |
| 3 | Data Migration | 📋 Ready | Day 3-4 |
| 4 | React Dashboard | ✅ Complete | Day 4-5 |
| 5 | PayMongo Integration | 📋 Ready | Day 5-6 |
| 6 | Testing & Deployment | 📋 Ready | Day 6-7 |

---

**Last Updated**: April 2024
**Version**: 1.0.0
**Next Review**: After first production deployment
