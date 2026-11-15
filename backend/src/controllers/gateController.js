const { Op } = require('sequelize');
const { Student, AttendanceLog } = require('../models');
const { sendAttendanceNotification } = require('../services/fcmService');
const { formatDateWIB } = require('../utils/date');

const COOLDOWN_SECONDS = 60;

/**
 * POST /api/v1/gate/scan
 * Header : X-Device-Token  (divalidasi oleh middleware deviceBinding)
 * Body   : { "nis": "20261001" }
 */
const scan = async (req, res, next) => {
  try {
    const { nis } = req.body;

    if (!nis) {
      return res.status(400).json({ success: false, message: 'NIS wajib diisi' });
    }

    // 1. Cari siswa berdasarkan NIS
    const student = await Student.findOne({ where: { nis } });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Siswa tidak ditemukan' });
    }

    const now = new Date();

    // 2. Ambil semua log hari ini (WIB) untuk siswa ini
    const todayWib = formatDateWIB(now);
    const startOfDay = new Date(`${todayWib}T00:00:00+07:00`);

    const todayLogs = await AttendanceLog.findAll({
      where: {
        student_id: student.id,
        scan_time: { [Op.gte]: startOfDay },
      },
      order: [['scan_time', 'DESC']],
    });

    // 3. Cooldown: scan apapun dalam 60 detik terakhir ditolak
    const lastLog = todayLogs[0] || null;
    if (lastLog) {
      const secondsSinceLast = (now - new Date(lastLog.scan_time)) / 1000;
      if (secondsSinceLast < COOLDOWN_SECONDS) {
        const remaining = Math.ceil(COOLDOWN_SECONDS - secondsSinceLast);
        return res.status(429).json({
          success: false,
          message: `Scan terlalu cepat. Coba lagi dalam ${remaining} detik`,
        });
      }
    }

    // 4. Tentukan tipe: check_in atau check_out
    //    Bergantian: belum ada log / log terakhir check_out → check_in, dan sebaliknya.
    const attendanceType = !lastLog || lastLog.attendance_type === 'check_out'
      ? 'check_in'
      : 'check_out';

    // 5. Simpan log presensi
    const log = await AttendanceLog.create({
      student_id: student.id,
      device_id: req.device.id,
      scan_time: now,
      attendance_type: attendanceType,
      status: 'hadir',
    });

    // 6. Kirim FCM ke orang tua — async, tidak memblokir response
    sendAttendanceNotification({
      fcmToken: student.parent_fcm_token,
      studentName: student.full_name,
      type: attendanceType,
      scanTime: now,
    });

    // 7. Response sukses ke tablet
    return res.json({
      success: true,
      attendance_type: attendanceType,
      student: {
        nis: student.nis,
        full_name: student.full_name,
      },
      scan_time: now,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { scan };
