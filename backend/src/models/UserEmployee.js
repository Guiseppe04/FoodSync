import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const UserEmployee = sequelize.define('UserEmployee', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(255)
  },
  full_name: {
    type: DataTypes.STRING(255)
  },
  role: {
    type: DataTypes.ENUM('admin', 'cashier', 'manager', 'driver', 'supervisor'),
    defaultValue: 'cashier'
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'suspended'),
    defaultValue: 'active'
  }
}, {
  tableName: 'user_employees',
  timestamps: true,
  underscored: true
});

export default UserEmployee;
