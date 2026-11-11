const { Router } = require('express');

const router = Router();

router.use('/auth', require('./auth'));
router.use('/gate', require('./gate'));
// router.use('/admin', require('./admin'));

module.exports = router;
