import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const SyncLog = sequelize.define('SyncLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  source_system: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  operation: {
    type: DataTypes.ENUM('INSERT', 'UPDATE', 'DELETE', 'SELECT'),
    allowNull: false
  },
  target_table: {
    type: DataTypes.STRING(100)
  },
  record_id: {
    type: DataTypes.INTEGER
  },
  sync_timestamp: {
    type: DataTypes.DATE,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('SUCCESS', 'FAILED', 'PARTIAL'),
    defaultValue: 'SUCCESS'
  },
  error_message: {
    type: DataTypes.TEXT
  },
  records_processed: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  duration_ms: {
    type: DataTypes.INTEGER
  }
}, {
  tableName: 'sys_sync_logs',
  timestamps: true,
  underscored: true
});

export default SyncLog;
