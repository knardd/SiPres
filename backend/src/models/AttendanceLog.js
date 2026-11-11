const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AttendanceLog = sequelize.define('attendance_logs', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  student_id: { type: DataTypes.BIGINT, allowNull: false },
  device_id: { type: DataTypes.INTEGER, allowNull: true },
  scan_time: { type: DataTypes.DATE, allowNull: false },
  attendance_type: { type: DataTypes.ENUM('check_in', 'check_out'), allowNull: false },
  status: {
    type: DataTypes.ENUM('hadir', 'sakit', 'izin', 'dispen', 'alpa'),
    defaultValue: 'hadir',
    allowNull: false,
  },
}, {
  timestamps: true,
  underscored: true,
  updatedAt: false,
  createdAt: 'created_at',
});

module.exports = AttendanceLog;
