const { Op } = require('sequelize');
const { Student, Class, AttendanceLog } = require('../../models');
const { formatDateWIB } = require('../../utils/date');

/**
 * Hitung rekap per siswa dalam rentang tanggal.
 * Mengambil log check_in terakhir per siswa per hari sebagai status efektif.
 */
async function hitungRekap({ class_id, dari, sampai }) {
  const todayStr = formatDateWIB(new Date());
  const [year, month] = todayStr.split('-');

  const startDateStr = dari || `${year}-${month}-01`;
  const endDateStr = sampai || todayStr;

  const startDate = new Date(`${startDateStr}T00:00:00+07:00`);
  const endDate = new Date(`${endDateStr}T23:59:59.999+07:00`);

  const studentWhere = {};
  if (class_id) studentWhere.class_id = class_id;

  const students = await Student.findAll({
    where: studentWhere,
    attributes: ['id', 'nis', 'full_name', 'class_id'],
    include: [{ model: Class, as: 'class', attributes: ['id', 'class_name'] }],
    order: [
      [{ model: Class, as: 'class' }, 'class_name', 'ASC'],
      ['full_name', 'ASC'],
    ],
  });

  if (students.length === 0) return { startDateStr, endDateStr, startDate, endDate, data: [] };

  const studentIds = students.map(s => s.id);
  const logs = await AttendanceLog.findAll({
    where: {
      student_id: { [Op.in]: studentIds },
      scan_time: { [Op.between]: [startDate, endDate] },
      attendance_type: 'check_in',
    },
    attributes: ['student_id', 'scan_time', 'status'],
    order: [['scan_time', 'ASC']],
  });

  // Kelompokkan log per siswa per hari — ambil yang terakhir per hari
  const logMap = {}; // { student_id: { 'YYYY-MM-DD': status } }
  for (const log of logs) {
    const key = log.student_id;
    const hari = formatDateWIB(log.scan_time);
    if (!logMap[key]) logMap[key] = {};
    logMap[key][hari] = log.status; // timpa dengan yang lebih baru
  }

  const data = students.map(s => {
    const hariMap = logMap[s.id] || {};
    const counts = { hadir: 0, sakit: 0, izin: 0, dispen: 0, alpa: 0 };
    for (const st of Object.values(hariMap)) {
      if (counts[st] !== undefined) counts[st]++;
    }
    return {
      id: s.id,
      nis: s.nis,
      full_name: s.full_name,
      class_name: s.class?.class_name || '-',
      ...counts,
      total_hadir_tercatat: Object.keys(hariMap).length,
    };
  });

  return { startDateStr, endDateStr, startDate, endDate, data };
}

/**
 * GET /api/v1/bk/rekap?class_id=&dari=YYYY-MM-DD&sampai=YYYY-MM-DD
 */
const getRekap = async (req, res, next) => {
  try {
    const { class_id, dari, sampai } = req.query;
    const { startDateStr, endDateStr, data } = await hitungRekap({ class_id, dari, sampai });

    res.json({
      success: true,
      periode: {
        dari: startDateStr,
        sampai: endDateStr,
      },
      total_siswa: data.length,
      data,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/bk/rekap/export?class_id=&dari=YYYY-MM-DD&sampai=YYYY-MM-DD
 * Download rekap sebagai file Excel (.xlsx)
 */
const exportExcel = async (req, res, next) => {
  try {
    const { class_id, dari, sampai } = req.query;
    const { startDateStr, endDateStr, startDate, endDate, data } = await hitungRekap({ class_id, dari, sampai });

    const ExcelJS = require('exceljs');
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'SiPres';

    const sheet = workbook.addWorksheet('Rekap Presensi');

    // Header info
    sheet.mergeCells('A1:J1');
    sheet.getCell('A1').value = 'REKAP PRESENSI SISWA';
    sheet.getCell('A1').font = { bold: true, size: 14 };
    sheet.getCell('A1').alignment = { horizontal: 'center' };

    sheet.mergeCells('A2:J2');
    sheet.getCell('A2').value = `Periode: ${startDateStr} s/d ${endDateStr}`;
    sheet.getCell('A2').alignment = { horizontal: 'center' };

    sheet.addRow([]); // baris kosong

    // Kolom
    sheet.columns = [
      { key: 'no',                  width: 5  },
      { key: 'nis',                 width: 15 },
      { key: 'full_name',           width: 30 },
      { key: 'class_name',          width: 15 },
      { key: 'hadir',               width: 8  },
      { key: 'sakit',               width: 8  },
      { key: 'izin',                width: 8  },
      { key: 'dispen',              width: 8  },
      { key: 'alpa',                width: 8  },
      { key: 'total_hadir_tercatat',width: 12 },
    ];

    const headerRow = sheet.addRow(['No', 'NIS', 'Nama Lengkap', 'Kelas', 'Hadir', 'Sakit', 'Izin', 'Dispen', 'Alpa', 'Total Tercatat']);
    headerRow.font = { bold: true };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD6E4F7' } };

    data.forEach((s, i) => {
      sheet.addRow({
        no: i + 1,
        nis: s.nis,
        full_name: s.full_name,
        class_name: s.class_name,
        hadir: s.hadir,
        sakit: s.sakit,
        izin: s.izin,
        dispen: s.dispen,
        alpa: s.alpa,
        total_hadir_tercatat: s.total_hadir_tercatat,
      });
    });

    const filename = `rekap-presensi-${startDateStr}-${endDateStr}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getRekap, exportExcel };
