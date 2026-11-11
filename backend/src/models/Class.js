const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Class = sequelize.define('classes', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  class_name: { type: DataTypes.STRING(20), unique: true, allowNull: false },
  homeroom_teacher_id: { type: DataTypes.BIGINT, allowNull: true },
}, {
  timestamps: false,
});

module.exports = Class;
