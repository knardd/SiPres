const { Device } = require('../../models');

const list = async (req, res, next) => {
  try {
    const devices = await Device.findAll();
    res.json({ success: true, devices });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { device_name, android_id } = req.body;

    if (!device_name || !android_id) {
      return res.status(400).json({ success: false, message: 'device_name dan android_id wajib diisi' });
    }

    const device = await Device.create({ device_name, android_id });
    res.status(201).json({ success: true, device });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ success: false, message: 'Android ID sudah terdaftar' });
    }
    next(err);
  }
};

const show = async (req, res, next) => {
  try {
    const device = await Device.findByPk(req.params.id);
    if (!device) return res.status(404).json({ success: false, message: 'Device tidak ditemukan' });
    res.json({ success: true, device });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const device = await Device.findByPk(req.params.id);
    if (!device) return res.status(404).json({ success: false, message: 'Device tidak ditemukan' });

    const { device_name, android_id, is_active } = req.body;
    if (device_name !== undefined) device.device_name = device_name;
    if (android_id !== undefined) device.android_id = android_id;
    if (is_active !== undefined) device.is_active = is_active;

    await device.save();
    res.json({ success: true, device });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ success: false, message: 'Android ID sudah terdaftar' });
    }
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const device = await Device.findByPk(req.params.id);
    if (!device) return res.status(404).json({ success: false, message: 'Device tidak ditemukan' });
    await device.destroy();
    res.json({ success: true, message: 'Device dihapus' });
  } catch (err) {
    next(err);
  }
};

const toggle = async (req, res, next) => {
  try {
    const device = await Device.findByPk(req.params.id);
    if (!device) return res.status(404).json({ success: false, message: 'Device tidak ditemukan' });

    device.is_active = !device.is_active;
    await device.save();

    res.json({ success: true, is_active: device.is_active });
  } catch (err) {
    next(err);
  }
};

module.exports = { list, create, show, update, remove, toggle };
