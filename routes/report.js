const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const controller = require('../controller/gradeController');

router.get('/me/report', auth, role('siswa'), controller.myReport);
router.get('/students/:id/grades', auth, role('guru'), controller.byStudent);
router.get('/config/grade-weights', auth, role('guru'), controller.weights);

module.exports = router;
