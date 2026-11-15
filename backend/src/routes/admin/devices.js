const { Router } = require('express');
const { list, create, show, update, remove, toggle } = require('../../controllers/admin/deviceController');

const router = Router();

router.get('/',     list);
router.post('/',    create);
router.get('/:id',  show);
router.put('/:id',  update);
router.delete('/:id', remove);
router.patch('/:id/toggle', toggle);

module.exports = router;
