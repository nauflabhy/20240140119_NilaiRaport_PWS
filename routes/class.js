const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const controller = require('../controller/classController');

router.get('/', auth, controller.list);
router.post('/', auth, role('guru'), controller.create);
router.put('/:id', auth, role('guru'), controller.update);
router.delete('/:id', auth, role('guru'), controller.remove);

router.get('/:id/subjects', auth, role('guru'), controller.listSubjects);
router.post('/:id/subjects', auth, role('guru'), controller.addSubject);
router.delete('/:id/subjects/:subjectId', auth, role('guru'), controller.removeSubject);

module.exports = router;
