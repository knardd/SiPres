const { Class, User, Student } = require('../../models');

const HOMEROOM_INCLUDE = {
  model: User,
  as: 'homeroom_teacher',
  attributes: ['id', 'username'],
};

const list = async (req, res, next) => {
  try {
    const classes = await Class.findAll({ include: [HOMEROOM_INCLUDE] });
    res.json({ success: true, classes });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { class_name, homeroom_teacher_id } = req.body;

    if (!class_name) {
      return res.status(400).json({ success: false, message: 'class_name wajib diisi' });
    }

    const kelas = await Class.create({ class_name, homeroom_teacher_id: homeroom_teacher_id || null });
    res.status(201).json({ success: true, class: kelas });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ success: false, message: 'Nama kelas sudah ada' });
    }
    next(err);
  }
};

const show = async (req, res, next) => {
  try {
    const kelas = await Class.findByPk(req.params.id, {
      include: [
        HOMEROOM_INCLUDE,
        { model: Student, as: 'students', attributes: ['id', 'nis', 'full_name'] },
      ],
    });
    if (!kelas) return res.status(404).json({ success: false, message: 'Kelas tidak ditemukan' });
    res.json({ success: true, class: kelas });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const kelas = await Class.findByPk(req.params.id);
    if (!kelas) return res.status(404).json({ success: false, message: 'Kelas tidak ditemukan' });

    const { class_name, homeroom_teacher_id } = req.body;
    if (class_name !== undefined) kelas.class_name = class_name;
    if (homeroom_teacher_id !== undefined) kelas.homeroom_teacher_id = homeroom_teacher_id;

    await kelas.save();
    res.json({ success: true, class: kelas });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ success: false, message: 'Nama kelas sudah ada' });
    }
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const kelas = await Class.findByPk(req.params.id);
    if (!kelas) return res.status(404).json({ success: false, message: 'Kelas tidak ditemukan' });
    await kelas.destroy();
    res.json({ success: true, message: 'Kelas dihapus' });
  } catch (err) {
    next(err);
  }
};

module.exports = { list, create, show, update, remove };
