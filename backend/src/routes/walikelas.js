const { getAbsensiHarian, inputAbsensi } = require('../controllers/walikelas/absensiController');
const { authenticate } = require('../middleware/authenticate');
const { Router } = require('express');

const router = Router();

// Middleware: harus login + is_homeroom = true (atau admin)
const requireHomeroom = (req, res, next) => {
  if (req.user.role === 'admin' || req.user.is_homeroom) return next();
  return res.status(403).json({ success: false, message: 'Akses ditolak: fitur khusus wali kelas' });
};

router.use(authenticate, requireHomeroom);

router.get('/absensi',  getAbsensiHarian);
router.post('/absensi', inputAbsensi);

module.exports = router;
