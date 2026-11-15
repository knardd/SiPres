const { Op } = require('sequelize');
const { Class, Student, AttendanceLog } = require('../../models');
const { formatDateWIB } = require('../../utils/date');

/**
 * Ambil kelas yang diampu wali kelas yang sedang login.
 * Throw 403 jika user bukan wali kelas atau kelasnya belum di-assign.
 */
async function getHomeroomClass(userId) {
  const kelas = await Class.findOne({ where: { homeroom_teacher_id: userId } });
  return kelas;
}

/**
 * GET /api/v1/walikelas/absensi?tanggal=YYYY-MM-DD
 * Menampilkan daftar siswa kelas beserta status kehadiran hari ini (atau tanggal tertentu).
 * Status per siswa diambil dari log terakhir hari itu.
 */
const getAbsensiHarian = async (req, res, next) => {
  try {
    const kelas = await getHomeroomClass(req.user.id);
    if (!kelas) {
      return res.status(403).json({ success: false, message: 'Anda belum ditugaskan sebagai wali kelas manapun' });
    }

    // Tentukan rentang hari dalam WIB
    const targetDateStr = req.query.tanggal || formatDateWIB(new Date());
    const startOfDay = new Date(`${targetDateStr}T00:00:00+07:00`);
    const endOfDay = new Date(`${targetDateStr}T23:59:59.999+07:00`);

    // Ambil semua siswa di kelas
    const students = await Student.findAll({
      where: { class_id: kelas.id },
      attributes: ['id', 'nis', 'full_name'],
      order: [['full_name', 'ASC']],
    });

    // Ambil semua log hari ini untuk siswa di kelas ini
    const studentIds = students.map(s => s.id);
    const logs = await AttendanceLog.findAll({
      where: {
        student_id: { [Op.in]: studentIds },
        scan_time: { [Op.between]: [startOfDay, endOfDay] },
      },
      order: [['scan_time', 'DESC']],
    });

    // Map log terbaru per siswa
    const latestLogByStudent = {};
    for (const log of logs) {
      if (!latestLogByStudent[log.student_id]) {
        latestLogByStudent[log.student_id] = log;
      }
    }

    const result = students.map(s => {
      const log = latestLogByStudent[s.id];
      return {
        id: s.id,
        nis: s.nis,
        full_name: s.full_name,
        status: log ? log.status : null,       // null = belum scan
        scan_time: log ? log.scan_time : null,
        attendance_type: log ? log.attendance_type : null,
        input_manual: log ? log.device_id === null : false,
      };
    });

    res.json({
      success: true,
      kelas: { id: kelas.id, class_name: kelas.class_name },
      tanggal: targetDateStr,
      siswa: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/walikelas/absensi
 * Body: { student_id, status, tanggal? }
 * Memasukkan / memperbarui status kehadiran manual untuk seorang siswa.
 * Status yang diizinkan: sakit, izin, dispen, alpa
 */
const inputAbsensi = async (req, res, next) => {
  try {
    const kelas = await getHomeroomClass(req.user.id);
    if (!kelas) {
      return res.status(403).json({ success: false, message: 'Anda belum ditugaskan sebagai wali kelas manapun' });
    }

    const { student_id, status, tanggal } = req.body;
    const ALLOWED_STATUS = ['sakit', 'izin', 'dispen', 'alpa'];

    if (!student_id || !status) {
      return res.status(400).json({ success: false, message: 'student_id dan status wajib diisi' });
    }

    if (!ALLOWED_STATUS.includes(status)) {
      return res.status(400).json({ success: false, message: `Status harus salah satu dari: ${ALLOWED_STATUS.join(', ')}` });
    }

    // Pastikan siswa masuk kelas yang diampu wali kelas ini
    const student = await Student.findOne({ where: { id: student_id, class_id: kelas.id } });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Siswa tidak ditemukan di kelas Anda' });
    }

    const scanTime = tanggal ? new Date(`${tanggal}T12:00:00+07:00`) : new Date();

    const log = await AttendanceLog.create({
      student_id: student.id,
      device_id: null,       // null = input manual oleh guru
      scan_time: scanTime,
      attendance_type: 'check_in',
      status,
    });

    res.status(201).json({
      success: true,
      message: `Status ${status} berhasil dicatat untuk ${student.full_name}`,
      log,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAbsensiHarian, inputAbsensi };
