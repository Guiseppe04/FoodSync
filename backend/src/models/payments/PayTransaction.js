import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const PayTransaction = sequelize.define('PayTransaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  payment_intent_id: {
    type: DataTypes.STRING(255),
    unique: true,
    allowNull: false
  },
  source_id: {
    type: DataTypes.STRING(255)
  },
  charge_id: {
    type: DataTypes.STRING(255)
  },
  amount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  amount_paid: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'PHP'
  },
  status: {
    type: DataTypes.ENUM('succeeded', 'failed', 'pending', 'expired', 'disputed'),
    defaultValue: 'pending'
  },
  payment_method: {
    type: DataTypes.ENUM('card', 'gcash', 'maya', 'bank_transfer', 'installment'),
    allowNull: false
  },
  card_type: {
    type: DataTypes.STRING(50)
  },
  card_last4: {
    type: DataTypes.STRING(4)
  },
  reference_number: {
    type: DataTypes.STRING(100)
  },
  pos_transaction_id: {
    type: DataTypes.INTEGER
  },
  log_order_id: {
    type: DataTypes.INTEGER
  },
  customer_email: {
    type: DataTypes.STRING(255)
  },
  customer_phone: {
    type: DataTypes.STRING(20)
  },
  description: {
    type: DataTypes.TEXT
  },
  metadata: {
    type: DataTypes.JSON
  },
  webhook_received_at: {
    type: DataTypes.DATE
  },
  settled_at: {
    type: DataTypes.DATE
  },
  failed_reason: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'pay_transactions',
  timestamps: true,
  underscored: true
});

export default PayTransaction;
