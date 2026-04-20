import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const InvAlert = sequelize.define('InvAlert', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  alert_type: {
    type: DataTypes.ENUM('low_stock', 'out_of_stock', 'overstock', 'expiring'),
    allowNull: false
  },
  current_level: {
    type: DataTypes.INTEGER
  },
  threshold_level: {
    type: DataTypes.INTEGER
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
    defaultValue: 'medium'
  },
  status: {
    type: DataTypes.ENUM('active', 'acknowledged', 'resolved'),
    defaultValue: 'active'
  },
  acknowledged_by: {
    type: DataTypes.INTEGER
  },
  acknowledged_at: {
    type: DataTypes.DATE
  },
  resolved_at: {
    type: DataTypes.DATE
  },
  notes: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'inv_alerts',
  timestamps: true,
  underscored: true
});

export default InvAlert;
