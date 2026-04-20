import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const AnalyticsDailySummary = sequelize.define('AnalyticsDailySummary', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  summary_date: {
    type: DataTypes.DATE,
    unique: true,
    allowNull: false
  },
  day_of_week: {
    type: DataTypes.STRING(10)
  },
  total_transactions: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  total_sales: {
    type: DataTypes.DECIMAL(14, 2),
    defaultValue: 0
  },
  total_discount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  total_tax: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  total_refunds: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  payment_breakdown: {
    type: DataTypes.JSON
  },
  top_items: {
    type: DataTypes.JSON
  },
  customer_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  average_ticket_value: {
    type: DataTypes.DECIMAL(10, 2)
  },
  cash_sales: {
    type: DataTypes.DECIMAL(14, 2),
    defaultValue: 0
  },
  card_sales: {
    type: DataTypes.DECIMAL(14, 2),
    defaultValue: 0
  },
  gcash_sales: {
    type: DataTypes.DECIMAL(14, 2),
    defaultValue: 0
  },
  maya_sales: {
    type: DataTypes.DECIMAL(14, 2),
    defaultValue: 0
  }
}, {
  tableName: 'analytics_daily_summary',
  timestamps: true,
  underscored: true
});

export default AnalyticsDailySummary;
