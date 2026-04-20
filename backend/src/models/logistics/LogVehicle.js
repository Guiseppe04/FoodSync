import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const LogVehicle = sequelize.define('LogVehicle', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  vehicle_name: {
    type: DataTypes.STRING(255)
  },
  vehicle_type: {
    type: DataTypes.STRING(100)
  },
  license_plate: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  manufacturer: {
    type: DataTypes.STRING(100)
  },
  model_year: {
    type: DataTypes.INTEGER
  },
  color: {
    type: DataTypes.STRING(50)
  },
  capacity_kg: {
    type: DataTypes.DECIMAL(10, 2)
  },
  capacity_cbm: {
    type: DataTypes.DECIMAL(10, 2)
  },
  insurance_expiry: {
    type: DataTypes.DATE
  },
  last_maintenance: {
    type: DataTypes.DATE
  },
  status: {
    type: DataTypes.ENUM('active', 'maintenance', 'retired', 'inactive'),
    defaultValue: 'active'
  }
}, {
  tableName: 'log_vehicles',
  timestamps: true,
  underscored: true
});

export default LogVehicle;
