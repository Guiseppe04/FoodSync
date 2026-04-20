# FoodSync Unified Database Integration Plan

## Overview
This document outlines the consolidated database schema for FoodSync, integrating data from:
- **floreantpos**: POS system (sales, inventory, transactions)
- **php-inventory-management-system**: Inventory management
- **peace_logistix**: Logistics & delivery tracking

---

## Phase 1: Unified Database Schema

### Database Name
`foodsync`

### Table Naming Convention
Tables will use prefixes for logical grouping:
- `pos_*` - POS and sales data
- `inv_*` - Inventory management
- `log_*` - Logistics and delivery
- `pay_*` - Payment transactions
- `user_*` - User and access control
- `sys_*` - System configuration

---

## Legacy System Mappings

### 1. floreantpos (Currently Derby database)
**Key Tables:**
- TRANSACTIONS → `pos_transactions`
- TICKET → `pos_tickets`
- TICKET_ITEMS → `pos_ticket_items`
- MENU_ITEMS → `pos_menu_items`
- MENU_CATEGORY → `pos_menu_categories`
- RESTAURANT_TABLE → `pos_tables`
- SHIFT → `pos_shifts`
- TERMINAL → `pos_terminals`
- USER → `user_employees`
- TAX → `pos_taxes`

**Key Fields to Extract:**
- Transaction: ID, TRANSACTION_TIME, TOTAL_PRICE, PAYMENT_TYPE, SUB_TOTAL, TOTAL_DISCOUNT, TOTAL_TAX
- Ticket: ID, CREATE_DATE, CLOSING_DATE, TABLE_NUMBER, TOTAL_AMOUNT, PAID_AMOUNT
- Menu Item: ID, name, category, price, description

### 2. php-inventory-management-system
**Key Tables (store database):**
- products → `inv_products`
- categories → `inv_categories`
- brands → `inv_brands`
- orders → `inv_orders` (supplier orders, not sales orders)
- order_items → `inv_order_items`
- users → `user_admins`

**Key Fields:**
- Product: product_id, product_name, quantity (stock), rate (cost), category_id, brand_id
- Category: categories_id, categories_name
- Brand: brand_id, brand_name

### 3. peace_logistix
**Key Tables:**
- drivers → `log_drivers`
- truck → `log_vehicles`
- reports → `log_delivery_reports`

**Key Fields:**
- Driver: ID, driver_name, phone, license_number, status
- Vehicle: ID, truck_name, license_plate, status
- Report: ID, truck_id, driver_id, destination, goods_value, remarks, created_at

---

## New FoodSync Tables

### Sales Analytics (`pos_sales_summary`)
Denormalized table for fast dashboard queries
```
- id (PK)
- date
- day_of_week
- total_sales
- total_transactions
- total_discount
- total_tax
- payment_breakdown (JSON: cash, card, gcash)
- top_items (JSON)
- created_at
```

### Inventory Alerts (`inv_alerts`)
Real-time low stock notifications
```
- id (PK)
- product_id (FK)
- alert_type (LOW_STOCK, OUT_OF_STOCK, OVERSTOCK)
- current_level
- threshold_level
- status (ACTIVE, RESOLVED)
- created_at
- resolved_at
```

### Payment Transactions (`pay_transactions`)
PayMongo payment records
```
- id (PK)
- payment_intent_id
- source_id
- amount
- currency
- status (succeeded, failed, pending)
- payment_method (card, gcash, maya, etc)
- reference_number
- pos_transaction_id (FK to pos_transactions)
- created_at
- updated_at
```

### Delivery Orders (`log_orders`)
Orders ready for delivery/logistics
```
- id (PK)
- pos_order_id (FK to pos_tickets)
- driver_id (FK to log_drivers)
- vehicle_id (FK to log_vehicles)
- destination_address
- goods_value
- delivery_status (pending, in_transit, delivered, cancelled)
- order_items (JSON with product/qty details)
- created_at
- updated_at
- delivered_at
```

### Data Sync Logs (`sys_sync_logs`)
Audit trail for data synchronization
```
- id (PK)
- source_system (floreantpos, inventory, logistics)
- operation (INSERT, UPDATE, DELETE)
- table_name
- record_id
- sync_timestamp
- status (SUCCESS, FAILED)
- error_message
- created_at
```

---

## User Roles & Access

### Read-Only User (Node.js Backend - Dashboard)
```sql
username: foodsync_reader
permissions: SELECT on all tables
```

### Read-Write User (Sync Service)
```sql
username: foodsync_sync
permissions: SELECT, INSERT, UPDATE on all tables
```

### Admin User
```sql
username: foodsync_admin
permissions: ALL PRIVILEGES
```

---

## Data Sync Strategy

### Polling Intervals
- **POS Transactions**: Every 30 seconds
- **Inventory Levels**: Every 2 minutes
- **Delivery Status**: Every 5 minutes
- **Payment Status**: Real-time via webhook

### Sync Triggers
1. **Cashier completes sale** → POS system records to floreantpos
2. **Sync service polls** → Reads new transactions from TRANSACTIONS table
3. **Normalizes data** → Creates entries in `pos_sales_summary`
4. **Updates dashboard** → Node.js API serves normalized data to React frontend

---

## Migration Steps

### Step 1: Create FoodSync Database
```
CREATE DATABASE foodsync CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Step 2: Create Table Schemas
- POS Tables (floreantpos mapping)
- Inventory Tables (php-inventory mapping)
- Logistics Tables (peace_logistix mapping)
- Analytics Tables (denormalized views)
- Payment Tables (PayMongo integration)
- Sync Audit Tables

### Step 3: Data Migration
- Export floreantpos Derby database → MySQL
- Export php-inventory store database → Tables with `inv_` prefix
- Export peace_logistix logistics data → Tables with `log_` prefix

### Step 4: Create Views & Procedures
- Aggregation views for dashboard
- Trigger procedures for stock deductions

### Step 5: Set Up Replication/Sync
- Configure Node.js backend to read from legacy tables
- Set up cron jobs for periodic sync

---

## Dashboard Data Requirements

### Sales View
```sql
SELECT date, SUM(total_sales) as daily_sales, COUNT(*) as transactions
FROM pos_sales_summary
WHERE date = CURDATE()
GROUP BY date;
```

### Inventory View
```sql
SELECT 
  p.product_name, 
  p.quantity as current_stock,
  a.threshold_level,
  CASE WHEN p.quantity <= a.threshold_level THEN 'LOW' ELSE 'OK' END as status
FROM inv_products p
LEFT JOIN inv_alerts a ON p.product_id = a.product_id;
```

### Logistics View
```sql
SELECT 
  o.id, o.destination_address, o.delivery_status,
  d.driver_name, v.truck_name
FROM log_orders o
JOIN log_drivers d ON o.driver_id = d.id
JOIN log_vehicles v ON o.vehicle_id = v.id
WHERE delivery_status != 'delivered';
```

### Payments View
```sql
SELECT 
  pt.id, pt.amount, pt.status, pt.payment_method,
  pt.reference_number, pt.created_at
FROM pay_transactions pt
WHERE pt.created_at >= DATE_SUB(NOW(), INTERVAL 1 DAY)
ORDER BY pt.created_at DESC;
```

---

## Next Steps
1. ✅ Document unified schema
2. ⏳ Create MySQL database with all tables
3. ⏳ Build Node.js Express backend with Sequelize ORM
4. ⏳ Implement polling/sync service
5. ⏳ Create REST API endpoints
6. ⏳ Build React dashboard components
7. ⏳ Integrate PayMongo webhooks
