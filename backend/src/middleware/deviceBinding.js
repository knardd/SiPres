const { Device } = require('../models');

/**
 * Middleware device binding.
 * Validasi header X-Device-Token terhadap tabel devices.
 * Hanya tablet terdaftar & aktif yang boleh akses route gate.
 */
const deviceBinding = async (req, res, next) => {
  const token = req.headers['x-device-token'];

  if (!token) {
    return res.status(403).json({ success: false, message: 'Perangkat tidak dikenal' });
  }

  try {
    const device = await Device.findOne({ where: { android_id: token, is_active: true } });

    if (!device) {
      return res.status(403).json({ success: false, message: 'Perangkat tidak terdaftar atau dinonaktifkan' });
    }

    // Simpan info device ke request untuk dipakai controller
    req.device = device;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = deviceBinding;
