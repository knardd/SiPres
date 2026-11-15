const bcrypt = require('bcryptjs');
const { User } = require('../../models');

const SAFE_ATTRS = { exclude: ['password_hash'] };

const list = async (req, res, next) => {
  try {
    const users = await User.findAll({ attributes: SAFE_ATTRS });
    res.json({ success: true, users });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { username, password, role, is_homeroom, is_bk } = req.body;

    if (!username || !password || !role) {
      return res.status(400).json({ success: false, message: 'username, password, dan role wajib diisi' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password_hash, role, is_homeroom, is_bk });

    const { password_hash: _, ...userData } = user.toJSON();
    res.status(201).json({ success: true, user: userData });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ success: false, message: 'Username sudah digunakan' });
    }
    next(err);
  }
};

const show = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: SAFE_ATTRS });
    if (!user) return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User tidak ditemukan' });

    const { username, password, role, is_homeroom, is_bk } = req.body;

    if (username !== undefined) user.username = username;
    if (role !== undefined) user.role = role;
    if (is_homeroom !== undefined) user.is_homeroom = is_homeroom;
    if (is_bk !== undefined) user.is_bk = is_bk;
    if (password) user.password_hash = await bcrypt.hash(password, 10);

    await user.save();

    const { password_hash: _, ...userData } = user.toJSON();
    res.json({ success: true, user: userData });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ success: false, message: 'Username sudah digunakan' });
    }
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    await user.destroy();
    res.json({ success: true, message: 'User dihapus' });
  } catch (err) {
    next(err);
  }
};

module.exports = { list, create, show, update, remove };
