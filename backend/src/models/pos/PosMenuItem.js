import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const PosMenuItem = sequelize.define('PosMenuItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  item_name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  cost_price: {
    type: DataTypes.DECIMAL(10, 2)
  },
  image_url: {
    type: DataTypes.STRING(500)
  },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'pos_menu_items',
  timestamps: true,
  underscored: true
});

export default PosMenuItem;
