import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const LogOrder = sequelize.define('LogOrder', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  order_number: {
    type: DataTypes.STRING(100),
    unique: true,
    allowNull: false
  },
  pos_ticket_id: {
    type: DataTypes.INTEGER
  },
  driver_id: {
    type: DataTypes.INTEGER
  },
  vehicle_id: {
    type: DataTypes.INTEGER
  },
  destination_address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  destination_lat: {
    type: DataTypes.DECIMAL(10, 8)
  },
  destination_lng: {
    type: DataTypes.DECIMAL(11, 8)
  },
  contact_person: {
    type: DataTypes.STRING(255)
  },
  contact_phone: {
    type: DataTypes.STRING(20)
  },
  goods_description: {
    type: DataTypes.TEXT
  },
  goods_value: {
    type: DataTypes.DECIMAL(12, 2)
  },
  goods_weight_kg: {
    type: DataTypes.DECIMAL(10, 2)
  },
  goods_volume_cbm: {
    type: DataTypes.DECIMAL(10, 2)
  },
  delivery_status: {
    type: DataTypes.ENUM('pending', 'assigned', 'in_transit', 'delivered', 'failed', 'cancelled'),
    defaultValue: 'pending'
  },
  priority: {
    type: DataTypes.ENUM('normal', 'urgent', 'express'),
    defaultValue: 'normal'
  },
  order_items: {
    type: DataTypes.JSON
  },
  special_instructions: {
    type: DataTypes.TEXT
  },
  proof_of_delivery_url: {
    type: DataTypes.STRING(500)
  },
  signature_url: {
    type: DataTypes.STRING(500)
  },
  delivery_notes: {
    type: DataTypes.TEXT
  },
  attempt_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  scheduled_date: {
    type: DataTypes.DATE
  },
  delivered_at: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'log_orders',
  timestamps: true,
  underscored: true
});

export default LogOrder;
