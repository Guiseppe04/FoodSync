import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const LogDriver = sequelize.define('LogDriver', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  driver_name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING(20)
  },
  email: {
    type: DataTypes.STRING(255)
  },
  license_number: {
    type: DataTypes.STRING(50)
  },
  license_expiry: {
    type: DataTypes.DATE
  },
  address: {
    type: DataTypes.TEXT
  },
  emergency_contact: {
    type: DataTypes.STRING(255)
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'on_leave', 'suspended'),
    defaultValue: 'active'
  },
  hire_date: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'log_drivers',
  timestamps: true,
  underscored: true
});

export default LogDriver;
