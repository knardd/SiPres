const { Router } = require('express');
const { scan } = require('../controllers/gateController');
const deviceBinding = require('../middleware/deviceBinding');

const router = Router();

// Semua route gate harus lolos device binding terlebih dahulu
router.use(deviceBinding);

router.post('/scan', scan);

module.exports = router;
