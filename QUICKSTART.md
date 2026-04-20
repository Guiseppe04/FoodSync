# FoodSync - Quick Start Guide

## ⚡ 5-Minute Setup

### 1. Database Setup
```bash
mysql -u root -p < foodsync_unified_schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# Edit .env with database credentials
npm install
npm run dev
```

Expected: `✓ Server running on port 3000`

### 3. Frontend
```bash
cd client
npm install
npm run dev
```

Expected: `VITE v4.x ready in XXXms`

### 4. Test Integration
```bash
# Open browser
http://localhost:5173

# Navigate to:
- /dashboard → Sales overview
- /inventory → Stock levels
- /logistics → Delivery tracking
- /payments → Transaction history
```

---

## 📊 Key Metrics on Dashboard

| Metric | Source | Refresh Rate | Format |
|--------|--------|--------------|--------|
| Total Sales | pos_transactions | Real-time | ₱XXX,XXX.XX |
| Transactions | pos_tickets count | Real-time | Integer |
| Avg Ticket | pos_transactions | Daily 11:59PM | ₱XX.XX |
| Low Stock Alerts | inv_alerts | Every 2 min | Count |
| Active Deliveries | log_orders | Every 5 min | List |
| Payment Status | pay_transactions | Every 1 min | Status |

---

## 🔄 Data Flow

```
Legacy Systems
    ↓
MySQL Database (foodsync)
    ↓
Node.js Polling Services (every 30-300s)
    ↓
Express API Endpoints
    ↓
React Dashboard (real-time charts)
```

---

## 📁 Project Structure

```
FoodSync/
├── backend/
│   ├── src/
│   │   ├── index.js              (Entry point)
│   │   ├── config/database.js    (DB connection)
│   │   ├── models/               (Sequelize models)
│   │   ├── services/             (Business logic)
│   │   │   ├── polling.js        (Cron jobs)
│   │   │   ├── sales.js
│   │   │   ├── inventory.js
│   │   │   ├── logistics.js
│   │   │   └── payments.js
│   │   └── routes/               (API endpoints)
│   ├── package.json
│   └── .env.example
├── client/
│   ├── src/
│   │   ├── app/pages/
│   │   │   ├── DashboardIntegrated.jsx
│   │   │   ├── InventoryIntegrated.jsx
│   │   │   ├── LogisticsIntegrated.jsx
│   │   │   └── PaymentsIntegrated.jsx
│   │   └── ...
│   └── package.json
├── foodsync_unified_schema.sql   (Database schema)
├── DATABASE_INTEGRATION_PLAN.md  (Architecture)
└── IMPLEMENTATION_GUIDE.md       (Detailed setup)
```

---

## 🔐 Database Users

```
User: foodsync_reader
Pass: readonly_password_change_me
Role: SELECT only (Dashboard API)

User: foodsync_sync
Pass: sync_password_change_me
Role: SELECT, INSERT, UPDATE (Sync service)

User: foodsync_admin
Pass: admin_password_change_me
Role: ALL (Management)
```

⚠️ **Change passwords before production!**

---

## 🛠️ Common Commands

```bash
# Backend
npm run dev          # Development mode
npm start            # Production mode
npm test             # Run tests
npm run migrate      # Database migrations

# Frontend
npm run dev          # Dev server
npm run build        # Build for production
npm run preview      # Preview build

# Database
mysql -u foodsync_sync -p foodsync
SHOW TABLES;         # List all tables
SELECT * FROM sys_sync_logs ORDER BY created_at DESC LIMIT 10;
```

---

## 🚨 Troubleshooting

| Problem | Solution |
|---------|----------|
| `ECONNREFUSED` | MySQL not running: `sudo service mysql start` |
| No data in dashboard | Check backend logs for sync errors |
| CORS error | Verify `CORS_ORIGIN` in `.env` |
| Slow queries | Check `sys_sync_logs` for duration > 1000ms |

---

## 📊 Sample Queries

```sql
-- Today's sales
SELECT SUM(total_amount) as total, COUNT(*) as count 
FROM pos_transactions 
WHERE DATE(transaction_time) = CURDATE();

-- Low stock products
SELECT * FROM inv_products 
WHERE current_quantity <= minimum_quantity;

-- Active deliveries
SELECT * FROM log_orders 
WHERE delivery_status IN ('pending', 'in_transit');

-- Failed payments
SELECT * FROM pay_transactions 
WHERE status = 'failed' 
ORDER BY created_at DESC;
```

---

## 🌐 API Endpoints Summary

**Base URL**: `http://localhost:3000/api`

```
Sales
  GET    /sales/today
  GET    /analytics/daily
  GET    /analytics/summary

Inventory
  GET    /inventory/alerts
  GET    /inventory/low-stock

Logistics
  GET    /logistics/active-routes
  POST   /logistics/orders
  PATCH  /logistics/orders/:id/status

Payments
  POST   /payments/webhook
  POST   /payments/record
```

---

## ✅ Implementation Checklist

- [ ] Database: `mysql -u root -p < foodsync_unified_schema.sql`
- [ ] Backend: `npm install` + `npm run dev`
- [ ] Frontend: `npm install` + `npm run dev`
- [ ] Browser: Navigate to `http://localhost:5173`
- [ ] Dashboard: Check sales metrics appear
- [ ] Inventory: Check alerts load
- [ ] Logistics: Check active routes display
- [ ] Payments: Check transaction history
- [ ] PayMongo: Configure webhook in PayMongo dashboard
- [ ] Production: Set secure passwords & deploy

---

## 📞 Support Resources

- **Database Schema**: See `foodsync_unified_schema.sql`
- **Architecture**: See `DATABASE_INTEGRATION_PLAN.md`
- **Detailed Setup**: See `IMPLEMENTATION_GUIDE.md`
- **Backend Logs**: `npm run dev` console output
- **Database Logs**: Check `sys_sync_logs` table
- **Frontend Logs**: Browser DevTools → Console

---

**Version**: 1.0.0
**Last Updated**: April 2024
