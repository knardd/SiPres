const { Op } = require('sequelize');
const { Student, Class, User, AttendanceLog } = require('../models');
const { formatDateWIB } = require('../utils/date');

/**
 * POST /api/v1/parent/verify
 * Body: { token: "..." }
 * Verifikasi token awal ketika orang tua pertama kali membuka aplikasi.
 */
const verifyToken = async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token wajib diisi',
      });
    }

    const student = await Student.findOne({
      where: { parent_access_token: token },
      attributes: ['id', 'nis', 'full_name', 'class_id'],
      include: [
        {
          model: Class,
          as: 'class',
          attributes: ['id', 'class_name'],
          include: [
            {
              model: User,
              as: 'homeroom_teacher',
              attributes: ['id', 'username'],
            },
          ],
        },
      ],
    });

    if (!student) {
      return res.status(401).json({
        success: false,
        message: 'Token akses tidak valid',
      });
    }

    res.json({
      success: true,
      message: 'Token valid',
      student: {
        id: student.id,
        nis: student.nis,
        full_name: student.full_name,
        class: student.class ? {
          id: student.class.id,
          class_name: student.class.class_name,
          homeroom_teacher: student.class.homeroom_teacher ? student.class.homeroom_teacher.username : null,
        } : null,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/parent/profile
 * Header: X-Parent-Token atau Authorization: Bearer <token>
 * Menampilkan data profil siswa dan informasi kelasnya.
 */
const getProfile = async (req, res) => {
  const student = req.student;

  res.json({
    success: true,
    student: {
      id: student.id,
      nis: student.nis,
      full_name: student.full_name,
      class: student.class ? {
        id: student.class.id,
        class_name: student.class.class_name,
        homeroom_teacher: student.class.homeroom_teacher ? student.class.homeroom_teacher.username : null,
      } : null,
    },
  });
};

/**
 * POST /api/v1/parent/fcm-token
 * Body: { fcm_token: "..." }
 * Mendaftarkan atau memperbarui token FCM perangkat HP orang tua.
 */
const updateFcmToken = async (req, res, next) => {
  try {
    const { fcm_token } = req.body;

    if (!fcm_token) {
      return res.status(400).json({
        success: false,
        message: 'fcm_token wajib diisi',
      });
    }

    req.student.parent_fcm_token = fcm_token;
    await req.student.save();

    res.json({
      success: true,
      message: 'Token FCM berhasil diperbarui',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/parent/timeline?bulan=YYYY-MM&tanggal=YYYY-MM-DD
 * Header: X-Parent-Token atau Authorization: Bearer <token>
 * Menampilkan riwayat presensi siswa harian atau bulanan.
 */
const getTimeline = async (req, res, next) => {
  try {
    const { bulan, tanggal } = req.query;
    let startDate;
    let endDate;

    if (tanggal) {
      startDate = new Date(`${tanggal}T00:00:00+07:00`);
      endDate = new Date(`${tanggal}T23:59:59.999+07:00`);
    } else if (bulan) {
      const [year, month] = bulan.split('-');
      const lastDay = new Date(year, Number(month), 0).getDate();
      startDate = new Date(`${year}-${month}-01T00:00:00+07:00`);
      endDate = new Date(`${year}-${month}-${String(lastDay).padStart(2, '0')}T23:59:59.999+07:00`);
    } else {
      // Default: Bulan berjalan saat ini (WIB)
      const todayStr = formatDateWIB(new Date());
      const [year, month] = todayStr.split('-');
      const lastDay = new Date(year, Number(month), 0).getDate();
      startDate = new Date(`${year}-${month}-01T00:00:00+07:00`);
      endDate = new Date(`${year}-${month}-${String(lastDay).padStart(2, '0')}T23:59:59.999+07:00`);
    }

    const logs = await AttendanceLog.findAll({
      where: {
        student_id: req.student.id,
        scan_time: {
          [Op.between]: [startDate, endDate],
        },
      },
      order: [['scan_time', 'ASC']],
    });

    // Kelompokkan log berdasarkan tanggal WIB (YYYY-MM-DD)
    const groupedDays = {};

    for (const log of logs) {
      const dateKey = formatDateWIB(log.scan_time);

      if (!groupedDays[dateKey]) {
        groupedDays[dateKey] = {
          date: dateKey,
          status: log.status,
          check_in: null,
          check_out: null,
          logs: [],
        };
      }

      // Catat waktu check in atau check out
      if (log.attendance_type === 'check_in' && !groupedDays[dateKey].check_in) {
        groupedDays[dateKey].check_in = log.scan_time;
      } else if (log.attendance_type === 'check_out') {
        groupedDays[dateKey].check_out = log.scan_time;
      }

      // Status efektif mengikuti log terakhir hari itu
      groupedDays[dateKey].status = log.status;

      groupedDays[dateKey].logs.push({
        id: log.id,
        type: log.attendance_type,
        status: log.status,
        time: log.scan_time,
        is_manual: log.device_id === null,
      });
    }

    const timeline = Object.values(groupedDays).sort((a, b) => b.date.localeCompare(a.date));

    res.json({
      success: true,
      student: {
        nis: req.student.nis,
        full_name: req.student.full_name,
      },
      timeline,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  verifyToken,
  getProfile,
  updateFcmToken,
  getTimeline,
};
