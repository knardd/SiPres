const { getRekap, exportExcel } = require('../controllers/bk/rekapController');
const { authenticate } = require('../middleware/authenticate');
const { Router } = require('express');

const router = Router();

// Middleware: harus login + is_bk = true, atau is_homeroom = true, atau admin
const requireBKOrAbove = (req, res, next) => {
  if (req.user.role === 'admin' || req.user.is_bk || req.user.is_homeroom) return next();
  return res.status(403).json({ success: false, message: 'Akses ditolak: fitur khusus Guru BK / Wali Kelas / Admin' });
};

router.use(authenticate, requireBKOrAbove);

router.get('/rekap',         getRekap);
router.get('/rekap/export',  exportExcel);

module.exports = router;
