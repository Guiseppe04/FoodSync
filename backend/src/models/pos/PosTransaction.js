import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const PosTransaction = sequelize.define('PosTransaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  ticket_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  terminal_id: {
    type: DataTypes.INTEGER
  },
  transaction_time: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  subtotal_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  discount_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  tax_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  total_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  payment_type: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  payment_method: {
    type: DataTypes.ENUM('cash', 'credit_card', 'debit_card', 'gcash', 'maya', 'check', 'transfer'),
    allowNull: false
  },
  card_type: {
    type: DataTypes.STRING(50)
  },
  card_number: {
    type: DataTypes.STRING(20)
  },
  reference_number: {
    type: DataTypes.STRING(100)
  },
  change_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('completed', 'voided', 'refunded', 'pending'),
    defaultValue: 'completed'
  },
  drawer_resetted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'pos_transactions',
  timestamps: true,
  underscored: true
});

export default PosTransaction;
