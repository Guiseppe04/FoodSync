import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const PosTicket = sequelize.define('PosTicket', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  ticket_number: {
    type: DataTypes.STRING(50),
    unique: true
  },
  terminal_id: {
    type: DataTypes.INTEGER
  },
  table_id: {
    type: DataTypes.INTEGER
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  shift_id: {
    type: DataTypes.INTEGER
  },
  create_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  closing_date: {
    type: DataTypes.DATE
  },
  number_of_guests: {
    type: DataTypes.INTEGER,
    defaultValue: 1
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
  paid_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  due_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  payment_status: {
    type: DataTypes.ENUM('pending', 'paid', 'partial', 'cancelled'),
    defaultValue: 'pending'
  },
  status: {
    type: DataTypes.ENUM('open', 'closed', 'voided', 'settled'),
    defaultValue: 'open'
  },
  void_reason: {
    type: DataTypes.TEXT
  },
  is_takeout: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'pos_tickets',
  timestamps: true,
  underscored: true
});

export default PosTicket;
