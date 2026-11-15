const QRCode = require('qrcode');
const { Student, Class } = require('../../models');
const { generateParentToken } = require('../../utils/token');

const CLASS_INCLUDE = { model: Class, as: 'class', attributes: ['id', 'class_name'] };

const list = async (req, res, next) => {
  try {
    const students = await Student.findAll({ include: [CLASS_INCLUDE] });
    res.json({ success: true, students });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { nis, full_name, class_id } = req.body;

    if (!nis || !full_name || !class_id) {
      return res.status(400).json({ success: false, message: 'nis, full_name, dan class_id wajib diisi' });
    }

    const parent_access_token = generateParentToken(8);
    const student = await Student.create({ nis, full_name, class_id, parent_access_token });
    res.status(201).json({ success: true, student });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ success: false, message: 'NIS sudah terdaftar' });
    }
    next(err);
  }
};

const show = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id, { include: [CLASS_INCLUDE] });
    if (!student) return res.status(404).json({ success: false, message: 'Siswa tidak ditemukan' });
    res.json({ success: true, student });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Siswa tidak ditemukan' });

    const { nis, full_name, class_id } = req.body;
    if (nis !== undefined) student.nis = nis;
    if (full_name !== undefined) student.full_name = full_name;
    if (class_id !== undefined) student.class_id = class_id;

    await student.save();
    res.json({ success: true, student });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ success: false, message: 'NIS sudah terdaftar' });
    }
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Siswa tidak ditemukan' });
    await student.destroy();
    res.json({ success: true, message: 'Siswa dihapus' });
  } catch (err) {
    next(err);
  }
};

const generateToken = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Siswa tidak ditemukan' });

    student.parent_access_token = generateParentToken(8);
    await student.save();

    res.json({ success: true, parent_access_token: student.parent_access_token });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/admin/students/:id/qr
 * Menghasilkan QR code kartu berdasarkan NIS siswa.
 * Parameter opsional: ?format=image (mengembalikan PNG langsung untuk browser/download)
 */
const getStudentQr = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Siswa tidak ditemukan' });

    // Jika diminta format langsung file image (PNG)
    if (req.query.format === 'image') {
      const buffer = await QRCode.toBuffer(student.nis, {
        type: 'png',
        width: 300,
        margin: 2,
      });
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Disposition', `inline; filename="qr-${student.nis}.png"`);
      return res.send(buffer);
    }

    // Default: mengembalikan data URL Base64 dalam format JSON
    const qrDataUrl = await QRCode.toDataURL(student.nis, {
      width: 300,
      margin: 2,
    });

    res.json({
      success: true,
      student: {
        id: student.id,
        nis: student.nis,
        full_name: student.full_name,
      },
      qr_code: qrDataUrl,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/admin/students/batch-qr/:class_id
 * Menghasilkan QR code untuk seluruh siswa dalam satu kelas sekaligus.
 * Mempermudah pihak sekolah/TU untuk mencetak kartu satu kelas secara serentak.
 */
const getClassBatchQr = async (req, res, next) => {
  try {
    const kelas = await Class.findByPk(req.params.class_id);
    if (!kelas) return res.status(404).json({ success: false, message: 'Kelas tidak ditemukan' });

    const students = await Student.findAll({
      where: { class_id: kelas.id },
      attributes: ['id', 'nis', 'full_name'],
      order: [['full_name', 'ASC']],
    });

    const studentsWithQr = await Promise.all(
      students.map(async (s) => {
        const qrDataUrl = await QRCode.toDataURL(s.nis, { width: 300, margin: 2 });
        return {
          id: s.id,
          nis: s.nis,
          full_name: s.full_name,
          qr_code: qrDataUrl,
        };
      })
    );

    res.json({
      success: true,
      class: {
        id: kelas.id,
        class_name: kelas.class_name,
      },
      total_students: studentsWithQr.length,
      students: studentsWithQr,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  list,
  create,
  show,
  update,
  remove,
  generateToken,
  getStudentQr,
  getClassBatchQr,
};
