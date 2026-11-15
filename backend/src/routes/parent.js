const { Router } = require('express');
const parentAuth = require('../middleware/parentAuth');
const {
  verifyToken,
  getProfile,
  getTimeline,
  updateFcmToken,
} = require('../controllers/parentController');

const router = Router();

// Verifikasi token awal (tanpa header, via request body)
router.post('/verify', verifyToken);

// Semua route di bawah ini wajib menyertakan token via header (X-Parent-Token atau Authorization: Bearer <token>)
router.use(parentAuth);

router.get('/profile', getProfile);
router.get('/timeline', getTimeline);
router.post('/fcm-token', updateFcmToken);

module.exports = router;
