-- ============================================================================
-- FoodSync Unified Database Schema
-- Consolidates: floreantpos, php-inventory-management-system, peace_logistix
-- ============================================================================

CREATE DATABASE IF NOT EXISTS foodsync CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE foodsync;

-- ============================================================================
-- USER & ACCESS CONTROL
-- ============================================================================

CREATE TABLE IF NOT EXISTS `user_employees` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `username` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255),
  `full_name` VARCHAR(255),
  `role` ENUM('admin', 'cashier', 'manager', 'driver', 'supervisor') DEFAULT 'cashier',
  `status` ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_role (role),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- POS SYSTEM TABLES (from floreantpos)
-- ============================================================================

CREATE TABLE IF NOT EXISTS `pos_terminals` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `terminal_name` VARCHAR(255) NOT NULL,
  `terminal_number` VARCHAR(50),
  `status` ENUM('active', 'inactive', 'maintenance') DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pos_menu_categories` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `category_name` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `display_order` INT DEFAULT 0,
  `active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pos_menu_items` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `item_name` VARCHAR(255) NOT NULL,
  `category_id` INT NOT NULL,
  `description` TEXT,
  `price` DECIMAL(10, 2) NOT NULL,
  `cost_price` DECIMAL(10, 2),
  `image_url` VARCHAR(500),
  `active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES pos_menu_categories(id),
  INDEX idx_category (category_id),
  INDEX idx_active (active),
  INDEX idx_price (price)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pos_tables` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `table_number` INT NOT NULL UNIQUE,
  `capacity` INT,
  `status` ENUM('available', 'occupied', 'reserved', 'maintenance') DEFAULT 'available',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pos_shifts` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `shift_name` VARCHAR(50) NOT NULL,
  `shift_start` TIME NOT NULL,
  `shift_end` TIME NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_name (shift_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pos_taxes` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `tax_name` VARCHAR(100) NOT NULL,
  `tax_percentage` DECIMAL(5, 2) NOT NULL,
  `is_default` BOOLEAN DEFAULT FALSE,
  `active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_default (is_default)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pos_tickets` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `ticket_number` VARCHAR(50) NOT NULL UNIQUE,
  `terminal_id` INT,
  `table_id` INT,
  `employee_id` INT NOT NULL,
  `shift_id` INT,
  `create_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `closing_date` DATETIME,
  `number_of_guests` INT DEFAULT 1,
  `subtotal_amount` DECIMAL(12, 2) DEFAULT 0,
  `discount_amount` DECIMAL(12, 2) DEFAULT 0,
  `tax_amount` DECIMAL(12, 2) DEFAULT 0,
  `total_amount` DECIMAL(12, 2) DEFAULT 0,
  `paid_amount` DECIMAL(12, 2) DEFAULT 0,
  `due_amount` DECIMAL(12, 2) DEFAULT 0,
  `payment_status` ENUM('pending', 'paid', 'partial', 'cancelled') DEFAULT 'pending',
  `status` ENUM('open', 'closed', 'voided', 'settled') DEFAULT 'open',
  `void_reason` TEXT,
  `transaction_type` VARCHAR(50),
  `is_takeout` BOOLEAN DEFAULT FALSE,
  `drawer_resetted` BOOLEAN DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (terminal_id) REFERENCES pos_terminals(id),
  FOREIGN KEY (table_id) REFERENCES pos_tables(id),
  FOREIGN KEY (employee_id) REFERENCES user_employees(id),
  FOREIGN KEY (shift_id) REFERENCES pos_shifts(id),
  INDEX idx_date (create_date),
  INDEX idx_status (status),
  INDEX idx_payment_status (payment_status),
  INDEX idx_terminal (terminal_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pos_ticket_items` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `ticket_id` INT NOT NULL,
  `menu_item_id` INT NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `unit_price` DECIMAL(10, 2) NOT NULL,
  `discount` DECIMAL(10, 2) DEFAULT 0,
  `tax` DECIMAL(10, 2) DEFAULT 0,
  `total_price` DECIMAL(12, 2) NOT NULL,
  `special_instructions` TEXT,
  `status` ENUM('pending', 'preparing', 'ready', 'served', 'cancelled') DEFAULT 'pending',
  `item_order` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES pos_tickets(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES pos_menu_items(id),
  INDEX idx_ticket (ticket_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pos_transactions` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `ticket_id` INT NOT NULL,
  `employee_id` INT NOT NULL,
  `terminal_id` INT,
  `transaction_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `subtotal_amount` DECIMAL(12, 2) DEFAULT 0,
  `discount_amount` DECIMAL(12, 2) DEFAULT 0,
  `tax_amount` DECIMAL(12, 2) DEFAULT 0,
  `total_amount` DECIMAL(12, 2) DEFAULT 0,
  `payment_type` VARCHAR(50) NOT NULL,
  `payment_method` ENUM('cash', 'credit_card', 'debit_card', 'gcash', 'maya', 'check', 'transfer') NOT NULL,
  `card_type` VARCHAR(50),
  `card_number` VARCHAR(20),
  `reference_number` VARCHAR(100),
  `change_amount` DECIMAL(12, 2) DEFAULT 0,
  `status` ENUM('completed', 'voided', 'refunded', 'pending') DEFAULT 'completed',
  `drawer_resetted` BOOLEAN DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES pos_tickets(id),
  FOREIGN KEY (employee_id) REFERENCES user_employees(id),
  FOREIGN KEY (terminal_id) REFERENCES pos_terminals(id),
  INDEX idx_date (transaction_time),
  INDEX idx_payment_type (payment_type),
  INDEX idx_payment_method (payment_method),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- INVENTORY SYSTEM TABLES (from php-inventory-management-system)
-- ============================================================================

CREATE TABLE IF NOT EXISTS `inv_brands` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `brand_name` VARCHAR(255) NOT NULL UNIQUE,
  `description` TEXT,
  `active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `inv_categories` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `category_name` VARCHAR(255) NOT NULL UNIQUE,
  `description` TEXT,
  `active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `inv_products` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `product_name` VARCHAR(255) NOT NULL,
  `product_code` VARCHAR(100) UNIQUE,
  `category_id` INT,
  `brand_id` INT,
  `description` TEXT,
  `cost_price` DECIMAL(12, 2),
  `selling_price` DECIMAL(12, 2),
  `current_quantity` INT DEFAULT 0,
  `minimum_quantity` INT DEFAULT 10,
  `maximum_quantity` INT DEFAULT 1000,
  `reorder_point` INT DEFAULT 50,
  `reorder_quantity` INT DEFAULT 100,
  `unit_of_measure` VARCHAR(50) DEFAULT 'pcs',
  `supplier_id` INT,
  `last_restocked` DATETIME,
  `image_url` VARCHAR(500),
  `barcode` VARCHAR(100),
  `active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES inv_categories(id),
  FOREIGN KEY (brand_id) REFERENCES inv_brands(id),
  INDEX idx_product_code (product_code),
  INDEX idx_category (category_id),
  INDEX idx_brand (brand_id),
  INDEX idx_active (active),
  INDEX idx_quantity (current_quantity),
  INDEX idx_barcode (barcode)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `inv_stock_movements` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `product_id` INT NOT NULL,
  `movement_type` ENUM('purchase', 'sales', 'adjustment', 'return', 'damage', 'transfer') NOT NULL,
  `quantity_change` INT NOT NULL,
  `previous_quantity` INT,
  `new_quantity` INT,
  `reference_id` VARCHAR(100),
  `reference_type` VARCHAR(50),
  `notes` TEXT,
  `employee_id` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES inv_products(id),
  FOREIGN KEY (employee_id) REFERENCES user_employees(id),
  INDEX idx_product (product_id),
  INDEX idx_date (created_at),
  INDEX idx_type (movement_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `inv_orders` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `order_number` VARCHAR(50) NOT NULL UNIQUE,
  `supplier_id` INT,
  `order_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expected_delivery_date` DATE,
  `actual_delivery_date` DATE,
  `subtotal` DECIMAL(12, 2) DEFAULT 0,
  `tax` DECIMAL(12, 2) DEFAULT 0,
  `shipping_cost` DECIMAL(12, 2) DEFAULT 0,
  `total_amount` DECIMAL(12, 2) DEFAULT 0,
  `status` ENUM('draft', 'pending', 'received', 'partial', 'cancelled') DEFAULT 'draft',
  `notes` TEXT,
  `created_by` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES user_employees(id),
  INDEX idx_date (order_date),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `inv_order_items` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `order_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `quantity_ordered` INT NOT NULL,
  `quantity_received` INT DEFAULT 0,
  `unit_cost` DECIMAL(12, 2) NOT NULL,
  `line_total` DECIMAL(12, 2) NOT NULL,
  `received_at` DATETIME,
  `status` ENUM('pending', 'received', 'partial', 'cancelled') DEFAULT 'pending',
  FOREIGN KEY (order_id) REFERENCES inv_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES inv_products(id),
  INDEX idx_order (order_id),
  INDEX idx_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- ALERTS & MONITORING
-- ============================================================================

CREATE TABLE IF NOT EXISTS `inv_alerts` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `product_id` INT NOT NULL,
  `alert_type` ENUM('low_stock', 'out_of_stock', 'overstock', 'expiring') NOT NULL,
  `current_level` INT,
  `threshold_level` INT,
  `priority` ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
  `status` ENUM('active', 'acknowledged', 'resolved') DEFAULT 'active',
  `acknowledged_by` INT,
  `acknowledged_at` DATETIME,
  `resolved_at` DATETIME,
  `notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES inv_products(id),
  FOREIGN KEY (acknowledged_by) REFERENCES user_employees(id),
  INDEX idx_product (product_id),
  INDEX idx_status (status),
  INDEX idx_priority (priority),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- LOGISTICS SYSTEM TABLES (from peace_logistix)
-- ============================================================================

CREATE TABLE IF NOT EXISTS `log_drivers` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `driver_name` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(20),
  `email` VARCHAR(255),
  `license_number` VARCHAR(50),
  `license_expiry` DATE,
  `address` TEXT,
  `emergency_contact` VARCHAR(255),
  `status` ENUM('active', 'inactive', 'on_leave', 'suspended') DEFAULT 'active',
  `hire_date` DATE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `log_vehicles` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `vehicle_name` VARCHAR(255),
  `vehicle_type` VARCHAR(100),
  `license_plate` VARCHAR(50) NOT NULL UNIQUE,
  `manufacturer` VARCHAR(100),
  `model_year` INT,
  `color` VARCHAR(50),
  `capacity_kg` DECIMAL(10, 2),
  `capacity_cbm` DECIMAL(10, 2),
  `insurance_expiry` DATE,
  `last_maintenance` DATE,
  `status` ENUM('active', 'maintenance', 'retired', 'inactive') DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_plate (license_plate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `log_orders` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `order_number` VARCHAR(100) NOT NULL UNIQUE,
  `pos_ticket_id` INT,
  `driver_id` INT,
  `vehicle_id` INT,
  `destination_address` TEXT NOT NULL,
  `destination_lat` DECIMAL(10, 8),
  `destination_lng` DECIMAL(11, 8),
  `contact_person` VARCHAR(255),
  `contact_phone` VARCHAR(20),
  `goods_description` TEXT,
  `goods_value` DECIMAL(12, 2),
  `goods_weight_kg` DECIMAL(10, 2),
  `goods_volume_cbm` DECIMAL(10, 2),
  `delivery_status` ENUM('pending', 'assigned', 'in_transit', 'delivered', 'failed', 'cancelled') DEFAULT 'pending',
  `priority` ENUM('normal', 'urgent', 'express') DEFAULT 'normal',
  `order_items` JSON,
  `special_instructions` TEXT,
  `proof_of_delivery_url` VARCHAR(500),
  `signature_url` VARCHAR(500),
  `delivery_notes` TEXT,
  `attempt_count` INT DEFAULT 0,
  `scheduled_date` DATE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `delivered_at` DATETIME,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (pos_ticket_id) REFERENCES pos_tickets(id),
  FOREIGN KEY (driver_id) REFERENCES log_drivers(id),
  FOREIGN KEY (vehicle_id) REFERENCES log_vehicles(id),
  INDEX idx_number (order_number),
  INDEX idx_status (delivery_status),
  INDEX idx_driver (driver_id),
  INDEX idx_date (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `log_delivery_reports` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `order_id` INT NOT NULL,
  `driver_id` INT NOT NULL,
  `vehicle_id` INT NOT NULL,
  `destination` TEXT NOT NULL,
  `goods_value` DECIMAL(12, 2),
  `delivery_date` DATE NOT NULL,
  `delivery_time_start` TIME,
  `delivery_time_end` TIME,
  `status` ENUM('pending', 'completed', 'failed', 'delayed') DEFAULT 'pending',
  `remarks` TEXT,
  `signature_required` BOOLEAN DEFAULT TRUE,
  `signature_data` LONGBLOB,
  `photos` JSON,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES log_orders(id),
  FOREIGN KEY (driver_id) REFERENCES log_drivers(id),
  FOREIGN KEY (vehicle_id) REFERENCES log_vehicles(id),
  INDEX idx_date (delivery_date),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `log_delivery_tracking` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `order_id` INT NOT NULL,
  `lat` DECIMAL(10, 8),
  `lng` DECIMAL(11, 8),
  `speed` DECIMAL(5, 2),
  `accuracy` DECIMAL(5, 2),
  `altitude` DECIMAL(10, 2),
  `timestamp` DATETIME NOT NULL,
  FOREIGN KEY (order_id) REFERENCES log_orders(id) ON DELETE CASCADE,
  INDEX idx_order (order_id),
  INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- PAYMENT SYSTEM TABLES (PayMongo Integration)
-- ============================================================================

CREATE TABLE IF NOT EXISTS `pay_transactions` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `payment_intent_id` VARCHAR(255) NOT NULL UNIQUE,
  `source_id` VARCHAR(255),
  `charge_id` VARCHAR(255),
  `amount` DECIMAL(12, 2) NOT NULL,
  `amount_paid` DECIMAL(12, 2) DEFAULT 0,
  `currency` VARCHAR(3) DEFAULT 'PHP',
  `status` ENUM('succeeded', 'failed', 'pending', 'expired', 'disputed') DEFAULT 'pending',
  `payment_method` ENUM('card', 'gcash', 'maya', 'bank_transfer', 'installment') NOT NULL,
  `card_type` VARCHAR(50),
  `card_last4` VARCHAR(4),
  `reference_number` VARCHAR(100),
  `pos_transaction_id` INT,
  `log_order_id` INT,
  `customer_email` VARCHAR(255),
  `customer_phone` VARCHAR(20),
  `description` TEXT,
  `metadata` JSON,
  `webhook_received_at` DATETIME,
  `settled_at` DATETIME,
  `failed_reason` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (pos_transaction_id) REFERENCES pos_transactions(id),
  FOREIGN KEY (log_order_id) REFERENCES log_orders(id),
  INDEX idx_intent_id (payment_intent_id),
  INDEX idx_status (status),
  INDEX idx_created (created_at),
  INDEX idx_method (payment_method)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pay_payment_links` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `payment_link_id` VARCHAR(255) NOT NULL UNIQUE,
  `pos_transaction_id` INT,
  `amount` DECIMAL(12, 2) NOT NULL,
  `currency` VARCHAR(3) DEFAULT 'PHP',
  `description` TEXT,
  `checkout_url` VARCHAR(500),
  `reference_number` VARCHAR(100),
  `status` ENUM('active', 'cancelled', 'paid', 'expired') DEFAULT 'active',
  `expires_at` DATETIME,
  `paid_at` DATETIME,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (pos_transaction_id) REFERENCES pos_transactions(id),
  INDEX idx_status (status),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- ANALYTICS & REPORTING TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS `analytics_daily_summary` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `summary_date` DATE NOT NULL UNIQUE,
  `day_of_week` VARCHAR(10),
  `total_transactions` INT DEFAULT 0,
  `total_sales` DECIMAL(14, 2) DEFAULT 0,
  `total_discount` DECIMAL(12, 2) DEFAULT 0,
  `total_tax` DECIMAL(12, 2) DEFAULT 0,
  `total_refunds` DECIMAL(12, 2) DEFAULT 0,
  `payment_breakdown` JSON,
  `top_items` JSON,
  `customer_count` INT DEFAULT 0,
  `average_ticket_value` DECIMAL(10, 2),
  `cash_sales` DECIMAL(14, 2) DEFAULT 0,
  `card_sales` DECIMAL(14, 2) DEFAULT 0,
  `gcash_sales` DECIMAL(14, 2) DEFAULT 0,
  `maya_sales` DECIMAL(14, 2) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_date (summary_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `analytics_hourly_summary` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `summary_datetime` DATETIME NOT NULL UNIQUE,
  `hour_of_day` INT,
  `transactions` INT DEFAULT 0,
  `sales` DECIMAL(12, 2) DEFAULT 0,
  `discount` DECIMAL(10, 2) DEFAULT 0,
  `tax` DECIMAL(10, 2) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_datetime (summary_datetime),
  INDEX idx_hour (hour_of_day)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- SYSTEM TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS `sys_sync_logs` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `source_system` VARCHAR(50) NOT NULL,
  `operation` ENUM('INSERT', 'UPDATE', 'DELETE', 'SELECT') NOT NULL,
  `target_table` VARCHAR(100),
  `record_id` INT,
  `sync_timestamp` DATETIME NOT NULL,
  `status` ENUM('SUCCESS', 'FAILED', 'PARTIAL') DEFAULT 'SUCCESS',
  `error_message` TEXT,
  `records_processed` INT DEFAULT 0,
  `duration_ms` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_source (source_system),
  INDEX idx_status (status),
  INDEX idx_timestamp (sync_timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `sys_audit_log` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `user_id` INT,
  `action` VARCHAR(255),
  `entity_type` VARCHAR(100),
  `entity_id` INT,
  `changes` JSON,
  `ip_address` VARCHAR(45),
  `user_agent` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user_employees(id),
  INDEX idx_user (user_id),
  INDEX idx_entity (entity_type),
  INDEX idx_timestamp (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- DATABASE USERS
-- ============================================================================

-- Create read-only user for Node.js backend (Dashboard)
CREATE USER IF NOT EXISTS 'foodsync_reader'@'localhost' IDENTIFIED BY 'readonly_password_change_me';
GRANT SELECT ON foodsync.* TO 'foodsync_reader'@'localhost';

-- Create read-write user for sync service
CREATE USER IF NOT EXISTS 'foodsync_sync'@'localhost' IDENTIFIED BY 'sync_password_change_me';
GRANT SELECT, INSERT, UPDATE ON foodsync.* TO 'foodsync_sync'@'localhost';

-- Create admin user
CREATE USER IF NOT EXISTS 'foodsync_admin'@'localhost' IDENTIFIED BY 'admin_password_change_me';
GRANT ALL PRIVILEGES ON foodsync.* TO 'foodsync_admin'@'localhost';

FLUSH PRIVILEGES;

-- ============================================================================
-- SAMPLE DATA
-- ============================================================================

-- Insert sample user
INSERT INTO user_employees (username, password, email, full_name, role, status)
VALUES ('admin', MD5('admin123'), 'admin@foodsync.local', 'Administrator', 'admin', 'active');

-- Insert sample shift
INSERT INTO pos_shifts (shift_name, shift_start, shift_end)
VALUES 
('Morning', '06:00:00', '14:00:00'),
('Afternoon', '14:00:00', '22:00:00'),
('Night', '22:00:00', '06:00:00');

-- Insert sample menu categories
INSERT INTO pos_menu_categories (category_name, description, display_order)
VALUES
('Main Course', 'Delicious main courses', 1),
('Appetizers', 'Starters and appetizers', 2),
('Beverages', 'Drinks and beverages', 3),
('Desserts', 'Sweet treats', 4);

-- Insert sample menu items
INSERT INTO pos_menu_items (item_name, category_id, description, price, cost_price)
VALUES
('Fried Chicken', 1, 'Crispy fried chicken', 250.00, 150.00),
('Carbonara Pasta', 1, 'Creamy carbonara pasta', 280.00, 120.00),
('Caesar Salad', 2, 'Fresh caesar salad', 200.00, 80.00),
('Iced Tea', 3, 'Cold iced tea', 50.00, 15.00);

-- Insert sample inventory categories
INSERT INTO inv_categories (category_name, description)
VALUES
('Supplies', 'General supplies'),
('Ingredients', 'Kitchen ingredients'),
('Equipment', 'Kitchen equipment');

-- Insert sample products
INSERT INTO inv_products (product_name, category_id, description, cost_price, selling_price, current_quantity, minimum_quantity, reorder_point)
VALUES
('Chicken Breast (kg)', 2, '1kg of fresh chicken breast', 200.00, 250.00, 50, 10, 30),
('Pasta (kg)', 2, '1kg of dried pasta', 80.00, 100.00, 100, 20, 50);

-- Insert sample drivers
INSERT INTO log_drivers (driver_name, phone, license_number, status)
VALUES
('Juan Dela Cruz', '09170000001', 'LIC001', 'active'),
('Maria Santos', '09170000002', 'LIC002', 'active');

-- Insert sample vehicles
INSERT INTO log_vehicles (vehicle_name, license_plate, status)
VALUES
('Van A', 'ABC-1234', 'active'),
('Motorcycle B', 'ABC-5678', 'active');
