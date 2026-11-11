const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Device = sequelize.define('devices', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  device_name: { type: DataTypes.STRING(50), allowNull: false },
  android_id: { type: DataTypes.STRING(100), unique: true, allowNull: false },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
}, {
  timestamps: true,
  underscored: true,
  updatedAt: false,
  createdAt: 'created_at',
});

module.exports = Device;
