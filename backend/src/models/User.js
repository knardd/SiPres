const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('users', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  role: { type: DataTypes.ENUM('admin', 'teacher'), defaultValue: 'teacher', allowNull: false },
  is_homeroom: { type: DataTypes.BOOLEAN, defaultValue: false },
  is_bk: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  timestamps: true,
  underscored: true,
  updatedAt: false,
  createdAt: 'created_at',
});

module.exports = User;
