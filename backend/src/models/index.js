const sequelize = require('../config/database');

const User = require('./User');
const Class = require('./Class');
const Student = require('./Student');
const Device = require('./Device');
const AttendanceLog = require('./AttendanceLog');

// --- Relasi ---
Class.belongsTo(User, { foreignKey: 'homeroom_teacher_id', as: 'homeroom_teacher' });
User.hasMany(Class, { foreignKey: 'homeroom_teacher_id', as: 'homeroom_classes' });

Student.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });
Class.hasMany(Student, { foreignKey: 'class_id', as: 'students' });

AttendanceLog.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Student.hasMany(AttendanceLog, { foreignKey: 'student_id', as: 'attendance_logs' });

AttendanceLog.belongsTo(Device, { foreignKey: 'device_id', as: 'device' });
Device.hasMany(AttendanceLog, { foreignKey: 'device_id', as: 'attendance_logs' });

module.exports = { sequelize, User, Class, Student, Device, AttendanceLog };
