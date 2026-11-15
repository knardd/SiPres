const { Router } = require('express');
const { list, create, show, update, remove } = require('../../controllers/admin/classController');

const router = Router();

router.get('/',     list);
router.post('/',    create);
router.get('/:id',  show);
router.put('/:id',  update);
router.delete('/:id', remove);

module.exports = router;
