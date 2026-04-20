import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const InvProduct = sequelize.define('InvProduct', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  product_name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  product_code: {
    type: DataTypes.STRING(100),
    unique: true
  },
  category_id: {
    type: DataTypes.INTEGER
  },
  brand_id: {
    type: DataTypes.INTEGER
  },
  description: {
    type: DataTypes.TEXT
  },
  cost_price: {
    type: DataTypes.DECIMAL(12, 2)
  },
  selling_price: {
    type: DataTypes.DECIMAL(12, 2)
  },
  current_quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  minimum_quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 10
  },
  maximum_quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 1000
  },
  reorder_point: {
    type: DataTypes.INTEGER,
    defaultValue: 50
  },
  reorder_quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 100
  },
  unit_of_measure: {
    type: DataTypes.STRING(50),
    defaultValue: 'pcs'
  },
  last_restocked: {
    type: DataTypes.DATE
  },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'inv_products',
  timestamps: true,
  underscored: true
});

export default InvProduct;
