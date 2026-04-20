# FoodSync - Unified Restaurant Management Platform

## Overview

FoodSync consolidates three independent legacy systems into a single, modern, unified platform:

- **floreantpos** - Point of Sale (POS) system
- **php-inventory-management-system** - Inventory management
- **peace_logistix** - Logistics & delivery tracking

All data now flows through a **unified MySQL database** with a **Node.js REST API backend** and **React dashboard frontend**.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     LEGACY SYSTEMS                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐     │
│  │ floreantpos  │  │   php-inventory  │  │  peace_logistix  │     │
│  │  (Derby DB)  │  │  (MySQL store)   │  │  (MySQL logistics)   │     │
│  └──────────────┘  └──────────────┘  └──────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
         │                    │                    │
         └────────────────────┼────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│         UNIFIED FOODSYNC DATABASE (MySQL)                       │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ pos_*          | inv_*         | log_*     | pay_*       │  │
│  │ transactions   | products      | orders    | transactions│  │
│  │ tickets        | categories    | drivers   | links       │  │
│  │ menu_items     | stock_moves   | vehicles  │             │  │
│  │ tables         | alerts        | tracking  │             │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
         ↑                              ↑
         │ (Insert/Update)     (Read Only)
         │                              │
    ┌────────────────────────────────────────┐
    │   NODE.JS BACKEND (Express.js)         │
    │  ┌────────────────────────────────┐   │
    │  │  Polling Services (node-cron)  │   │
    │  │  • Sales sync (30s)            │   │
    │  │  • Inventory check (2min)      │   │
    │  │  • Logistics update (5min)     │   │
    │  │  • Payment status (1min)       │   │
    │  └────────────────────────────────┘   │
    │  ┌────────────────────────────────┐   │
    │  │  REST API Endpoints            │   │
    │  │  • /api/sales/*                │   │
    │  │  • /api/inventory/*            │   │
    │  │  • /api/logistics/*            │   │
    │  │  • /api/payments/*             │   │
    │  │  • /api/analytics/*            │   │
    │  └────────────────────────────────┘   │
    │  ┌────────────────────────────────┐   │
    │  │  PayMongo Integration          │   │
    │  │  • Webhook handler             │   │
    │  │  • Payment reconciliation      │   │
    │  └────────────────────────────────┘   │
    └────────────────────────────────────────┘
              ↑                  ↓
              │ (JSON/REST)      │ (Webhooks)
              │                  ↓
         ┌────────────────────────────────────┐
         │   PAYMONGO PAYMENT GATEWAY         │
         │   (Card/GCash/Maya)                │
         └────────────────────────────────────┘
              ↑
              │ (HTTPS)
         ┌────────────────────────────────────┐
         │   REACT DASHBOARD (Web App)        │
         │  ┌────────────────────────────┐   │
         │  │ Dashboard (Sales Overview)  │   │
         │  │ • Real-time KPIs           │   │
         │  │ • Payment breakdown        │   │
         │  │ • Weekly trends            │   │
         │  └────────────────────────────┘   │
         │  ┌────────────────────────────┐   │
         │  │ Inventory View             │   │
         │  │ • Active alerts            │   │
         │  │ • Low-stock products       │   │
         │  │ • Stock levels             │   │
         │  └────────────────────────────┘   │
         │  ┌────────────────────────────┐   │
         │  │ Logistics Tracker          │   │
         │  │ • Active routes            │   │
         │  │ • Delivery status          │   │
         │  │ • Driver/vehicle info      │   │
         │  └────────────────────────────┘   │
         │  ┌────────────────────────────┐   │
         │  │ Payments Log               │   │
         │  │ • Transaction history      │   │
         │  │ • Status tracking          │   │
         │  │ • Payment methods          │   │
         │  └────────────────────────────┘   │
         └────────────────────────────────────┘
```

---

## Quick Start

### 1. Database Setup
```bash
mysql -u root -p < foodsync_unified_schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials
npm install
npm run dev  # runs on port 3000
```

### 3. Frontend
```bash
cd client
npm install
npm run dev  # runs on port 5173
```

### 4. Access Dashboard
Open browser: `http://localhost:5173`

---

## Project Structure

```
FoodSync/
├── backend/                        # Node.js Express API
│   ├── src/
│   │   ├── index.js               # Entry point
│   │   ├── config/                # Configuration
│   │   ├── models/                # Sequelize ORM models
│   │   ├── services/              # Business logic & polling
│   │   └── routes/                # API endpoints
│   ├── package.json
│   └── .env.example
│
├── client/                         # React frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── pages/
│   │   │   │   ├── DashboardIntegrated.jsx
│   │   │   │   ├── InventoryIntegrated.jsx
│   │   │   │   ├── LogisticsIntegrated.jsx
│   │   │   │   └── PaymentsIntegrated.jsx
│   │   │   └── ...
│   │   └── ...
│   └── package.json
│
├── foodsync_unified_schema.sql     # Database schema
├── DATABASE_INTEGRATION_PLAN.md    # Architecture & design
├── IMPLEMENTATION_GUIDE.md         # Detailed setup instructions
├── QUICKSTART.md                   # Quick reference guide
└── README.md                       # This file
```

---

## Key Features

### 🎯 Real-Time Dashboard
- **KPI Cards**: Total sales, transactions, avg ticket, discounts
- **Payment Breakdown**: Pie chart of cash/card/GCash/Maya
- **Sales Trends**: Line chart of weekly sales
- **Performance Metrics**: Bar chart of key indicators

### 📦 Inventory Management
- **Active Alerts**: Color-coded by priority (critical/high/medium)
- **Low-Stock Tracking**: Automatic alerts when stock ≤ minimum
- **Stock Levels**: Real-time inventory display with thresholds
- **Auto-Reorder**: Support for automatic reorder point triggers

### 🚚 Logistics Tracking
- **Active Routes**: Real-time delivery status
- **Delivery Status**: Pending → Assigned → In Transit → Delivered
- **Driver Management**: Driver name, contact, license info
- **Vehicle Tracking**: License plate, capacity, location

### 💳 Payment Processing
- **PayMongo Integration**: Card, GCash, Maya, Bank Transfer
- **Real-Time Status**: Succeeded/Failed/Pending updates
- **Transaction History**: Complete audit trail
- **Payment Methods**: Multiple payment options

### 📊 Analytics
- **Daily Summaries**: Aggregated metrics every night at 11:59 PM
- **Historical Data**: 30+ days of sales history
- **Payment Breakdown**: Revenue by payment method
- **Top Items**: Best-selling products daily

---

## API Endpoints

### Sales Analytics
```
GET  /api/sales/today
GET  /api/analytics/daily
GET  /api/analytics/summary
```

### Inventory Management
```
GET  /api/inventory/alerts
GET  /api/inventory/low-stock
```

### Logistics
```
GET    /api/logistics/active-routes
POST   /api/logistics/orders
PATCH  /api/logistics/orders/:id/status
```

### Payments
```
POST  /api/payments/webhook
POST  /api/payments/record
```

---

## Database Schema

**40 Tables organized by system:**

| Prefix | Purpose | Count |
|--------|---------|-------|
| `pos_` | POS transactions, menu, tables | 10 |
| `inv_` | Inventory products, categories, stock | 8 |
| `log_` | Logistics drivers, vehicles, deliveries | 4 |
| `pay_` | Payment transactions & links | 2 |
| `analytics_` | Daily/hourly summaries | 2 |
| `sys_` | System logs & audit trail | 2 |
| `user_` | User management & permissions | 1 |

See [foodsync_unified_schema.sql](foodsync_unified_schema.sql) for full details.

---

## Data Flow

1. **Legacy Systems** write to their respective databases
2. **Polling Services** (node-cron) read from legacy tables at regular intervals:
   - Sales: Every 30 seconds
   - Inventory: Every 2 minutes
   - Logistics: Every 5 minutes
   - Payments: Every 1 minute
3. **Data is normalized** and written to unified `foodsync` database
4. **React Dashboard** queries via REST API
5. **Charts update** in real-time with latest data

---

## Technologies Used

### Backend
- **Node.js 18+** - JavaScript runtime
- **Express.js** - Web framework
- **Sequelize** - ORM for MySQL
- **node-cron** - Scheduled tasks
- **MySQL2** - MySQL driver
- **PayMongo SDK** - Payment processing

### Frontend
- **React 18+** - UI framework
- **Recharts** - Data visualization
- **Lucide React** - Icons
- **Tailwind CSS** - Styling
- **Vite** - Build tool

### Database
- **MySQL 5.7+** - Relational database
- **InnoDB** - Storage engine with foreign keys

---

## HCI Considerations

### Visual Design
- **Clear hierarchy**: Large KPIs, secondary metrics, details
- **Color coding**: Red (alert), Yellow (warning), Green (ok), Blue (info)
- **Icons**: Quick visual recognition of data types
- **Responsive**: Works on desktop, tablet, mobile

### Usability
- **Minimal clicks**: Critical info on first screen
- **Real-time updates**: Charts refresh automatically
- **Alerts prominent**: High-priority items highlighted
- **Accessibility**: ARIA labels, keyboard navigation, semantic HTML

### Performance
- **Fast loading**: API responses < 200ms target
- **Optimized queries**: Database indexing on frequent columns
- **Caching ready**: Designed for Redis integration
- **WebSocket ready**: Can switch from polling to real-time updates

---

## Deployment

### Development
```bash
npm run dev
```

### Production
```bash
npm run build
npm start
```

See [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) for detailed deployment steps.

---

## Monitoring & Maintenance

### Health Checks
```bash
# API health
curl http://localhost:3000/api/health

# Database sync logs
SELECT * FROM sys_sync_logs ORDER BY created_at DESC LIMIT 10;

# Failed operations
SELECT * FROM sys_sync_logs WHERE status = 'FAILED';
```

### Backups
```bash
# Daily backup
mysqldump -u foodsync_admin -p foodsync > backup_$(date +%Y%m%d).sql
```

### Performance
- Monitor sync times in `sys_sync_logs`
- Check slow query log for db bottlenecks
- Use PM2 for process monitoring in production

---

## Documentation

| Document | Purpose |
|----------|---------|
| [QUICKSTART.md](QUICKSTART.md) | 5-minute setup & quick reference |
| [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) | Complete setup & deployment guide |
| [DATABASE_INTEGRATION_PLAN.md](DATABASE_INTEGRATION_PLAN.md) | Architecture & schema design |
| [foodsync_unified_schema.sql](foodsync_unified_schema.sql) | SQL database schema |

---

## Configuration

### Environment Variables (.env)

```env
# Server
PORT=3000
NODE_ENV=development
APP_NAME=FoodSync Backend

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=foodsync_sync
DB_PASSWORD=sync_password_change_me
DB_NAME=foodsync

# Frontend
CORS_ORIGIN=http://localhost:5173

# PayMongo
PAYMONGO_PUBLIC_KEY=pk_test_xxxxx
PAYMONGO_SECRET_KEY=sk_test_xxxxx
PAYMONGO_WEBHOOK_SECRET=whsk_xxxxx

# Polling Intervals (seconds)
POLL_POS_INTERVAL=30
POLL_INVENTORY_INTERVAL=120
POLL_LOGISTICS_INTERVAL=300
POLL_PAYMENT_INTERVAL=60
```

---

## Support & Troubleshooting

### Common Issues

**Database Connection Failed**
- Check MySQL is running: `sudo service mysql status`
- Verify credentials in .env
- Ensure user has permissions: `GRANT ALL ON foodsync.* TO 'foodsync_sync'@'localhost';`

**No Data on Dashboard**
- Check backend is running: `curl http://localhost:3000/api/health`
- Check sync logs for errors: `SELECT * FROM sys_sync_logs WHERE status = 'FAILED';`
- Verify database has test data: `SELECT COUNT(*) FROM pos_transactions;`

**CORS Errors**
- Update `CORS_ORIGIN` in .env to match frontend URL
- Restart backend after config change

See [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) for more troubleshooting.

---

## Roadmap

### Phase 1 (Current): ✅ Complete
- Unified database schema
- Node.js backend with polling
- React dashboard core pages
- PayMongo webhook handler

### Phase 2 (Future): 📋 Planned
- WebSocket for real-time updates (eliminate polling)
- Mobile app (React Native)
- Advanced analytics & reports
- Multi-location support
- Staff performance tracking
- Inventory forecasting

### Phase 3 (Future): 📋 Planned
- Integration with more payment providers
- SMS notifications
- Email reports
- Customer loyalty program
- Kitchen display system (KDS)

---

## Contributing

1. Create a feature branch: `git checkout -b feature/new-feature`
2. Commit changes: `git commit -m "Add new feature"`
3. Push to branch: `git push origin feature/new-feature`
4. Submit pull request

---

## License

This project is proprietary and confidential.

---

## Support

For issues or questions:
1. Check the [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)
2. Review database sync logs: `SELECT * FROM sys_sync_logs`
3. Check backend logs: Run `npm run dev`
4. Review API responses for error messages

---

## Version

**Current Version**: 1.0.0
**Last Updated**: April 2024
**Next Review**: After first production deployment

---

**FoodSync** - Unified restaurant management platform for the modern age.
