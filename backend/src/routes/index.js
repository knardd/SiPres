const { Router } = require('express');

const router = Router();

router.use('/auth',       require('./auth'));
router.use('/gate',       require('./gate'));
router.use('/admin',      require('./admin'));
router.use('/walikelas',  require('./walikelas'));
router.use('/bk',         require('./bk'));
router.use('/parent',     require('./parent'));

module.exports = router;
