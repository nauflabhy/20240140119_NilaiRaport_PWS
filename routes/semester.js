const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const controller = require('../controller/semesterController');

router.get('/', auth, controller.list);
router.post('/', auth, role('guru'), controller.create);
router.put('/:id', auth, role('guru'), controller.update);
router.delete('/:id', auth, role('guru'), controller.remove);

module.exports = router;
