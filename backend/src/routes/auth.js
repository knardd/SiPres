const { Router } = require('express');
const { login, me } = require('../controllers/authController');
const { authenticate } = require('../middleware/authenticate');

const router = Router();

router.post('/login', login);
router.get('/me', authenticate, me);

module.exports = router;
