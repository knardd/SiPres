const { Router } = require('express');
const { authenticate, authorize } = require('../middleware/authenticate');

const router = Router();

// Semua route admin butuh JWT + role admin
router.use(authenticate, authorize('admin'));

router.use('/users',    require('./admin/users'));
router.use('/classes',  require('./admin/classes'));
router.use('/students', require('./admin/students'));
router.use('/devices',  require('./admin/devices'));

module.exports = router;
