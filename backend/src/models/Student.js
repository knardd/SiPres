const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Student = sequelize.define('students', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  nis: { type: DataTypes.STRING(20), unique: true, allowNull: false },
  full_name: { type: DataTypes.STRING(100), allowNull: false },
  class_id: { type: DataTypes.INTEGER, allowNull: false },
  parent_access_token: { type: DataTypes.STRING(50), unique: true, allowNull: true },
  parent_fcm_token: { type: DataTypes.STRING(255), allowNull: true },
}, {
  timestamps: true,
  underscored: true,
  updatedAt: false,
  createdAt: 'created_at',
});

module.exports = Student;
