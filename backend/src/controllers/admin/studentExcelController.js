const ExcelJS = require('exceljs');
const { Student, Class, User } = require('../../models');
const { generateParentToken } = require('../../utils/token');

/**
 * GET /api/v1/admin/students/excel/template
 * Mengunduh file template Excel (.xlsx) untuk pengisian data siswa.
 */
const downloadTemplate = async (req, res, next) => {
  try {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'SiPres';

    const sheet = workbook.addWorksheet('Template Siswa');

    // Definisi kolom
    sheet.columns = [
      { header: 'NIS', width: 20, key: 'nis' },
      { header: 'Nama Lengkap', width: 35, key: 'full_name' },
      { header: 'Nama Kelas', width: 20, key: 'class_name' },
    ];

    // Styling baris header
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1E40AF' }, // Biru profesional
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

    // Baris contoh pengisian data
    sheet.addRow({
      nis: '20261001',
      full_name: 'Ahmad Dahlan',
      class_name: 'X IPA 1',
    });

    sheet.addRow({
      nis: '20261002',
      full_name: 'Siti Rahma',
      class_name: 'X IPA 1',
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="template-import-siswa.xlsx"');

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/admin/students/excel/export?class_id=...
 * Mengunduh seluruh data siswa (atau difilter per kelas) ke file Excel (.xlsx).
 */
const exportStudents = async (req, res, next) => {
  try {
    const { class_id } = req.query;
    const where = {};
    if (class_id) where.class_id = class_id;

    const students = await Student.findAll({
      where,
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
      order: [
        [{ model: Class, as: 'class' }, 'class_name', 'ASC'],
        ['full_name', 'ASC'],
      ],
    });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'SiPres';

    const sheet = workbook.addWorksheet('Data Siswa');

    // Header tabel
    sheet.columns = [
      { key: 'no', width: 6 },
      { key: 'nis', width: 18 },
      { key: 'full_name', width: 32 },
      { key: 'class_name', width: 18 },
      { key: 'homeroom', width: 22 },
      { key: 'parent_token', width: 36 },
    ];

    const header = sheet.addRow(['No', 'NIS', 'Nama Lengkap', 'Kelas', 'Wali Kelas', 'Token Akses Ortu']);
    header.font = { bold: true };
    header.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFD6E4F7' },
    };

    students.forEach((s, idx) => {
      sheet.addRow({
        no: idx + 1,
        nis: s.nis,
        full_name: s.full_name,
        class_name: s.class ? s.class.class_name : '-',
        homeroom: s.class && s.class.homeroom_teacher ? s.class.homeroom_teacher.username : '-',
        parent_token: s.parent_access_token || '-',
      });
    });

    const filename = `data-siswa-${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/admin/students/excel/import
 * Membaca file Excel yang diunggah, lalu memasukkan atau memperbarui data siswa secara massal.
 * Jika NIS belum ada: Buat data baru + generate parent_access_token.
 * Jika NIS sudah ada: Perbarui nama dan kelas (bisa untuk kenaikan kelas massal).
 */
const importStudents = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File Excel (.xlsx) wajib diunggah',
      });
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(req.file.buffer);

    const worksheet = workbook.worksheets[0];
    if (!worksheet) {
      return res.status(400).json({
        success: false,
        message: 'File Excel tidak memiliki lembar kerja (worksheet)',
      });
    }

    let createdCount = 0;
    let updatedCount = 0;
    const errors = [];

    // Cache kelas agar tidak query berulang-ulang
    const classCache = new Map();

    const rowCount = worksheet.rowCount;

    for (let rowNumber = 2; rowNumber <= rowCount; rowNumber++) {
      const row = worksheet.getRow(rowNumber);

      const nisRaw = row.getCell(1).value;
      const nameRaw = row.getCell(2).value;
      const classRaw = row.getCell(3).value;

      // Lewati baris kosong
      if (!nisRaw && !nameRaw && !classRaw) continue;

      const nis = nisRaw ? String(nisRaw).trim() : '';
      const fullName = nameRaw ? String(nameRaw).trim() : '';
      const className = classRaw ? String(classRaw).trim() : '';

      if (!nis || !fullName || !className) {
        errors.push({
          row: rowNumber,
          message: 'NIS, Nama Lengkap, dan Nama Kelas wajib diisi',
        });
        continue;
      }

      // Ambil atau buat kelas otomatis jika belum ada
      let kelasId = classCache.get(className.toLowerCase());
      if (!kelasId) {
        const [kelas] = await Class.findOrCreate({
          where: { class_name: className },
        });
        kelasId = kelas.id;
        classCache.set(className.toLowerCase(), kelasId);
      }

      // Cek apakah NIS siswa sudah terdaftar
      const existingStudent = await Student.findOne({ where: { nis } });

      if (existingStudent) {
        // Update data siswa (termasuk update kelas untuk kenaikan kelas)
        existingStudent.full_name = fullName;
        existingStudent.class_id = kelasId;
        await existingStudent.save();
        updatedCount++;
      } else {
        // Buat siswa baru
        const parent_access_token = generateParentToken(8);
        await Student.create({
          nis,
          full_name: fullName,
          class_id: kelasId,
          parent_access_token,
        });
        createdCount++;
      }
    }

    res.json({
      success: true,
      message: 'Proses import data siswa selesai',
      summary: {
        total_berhasil: createdCount + updatedCount,
        data_baru: createdCount,
        data_diperbarui: updatedCount,
        gagal: errors.length,
        errors,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  downloadTemplate,
  exportStudents,
  importStudents,
};
