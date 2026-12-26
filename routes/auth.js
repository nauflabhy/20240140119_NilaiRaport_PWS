const router = require('express').Router();
const controller = require('../controller/authController');
const auth = require('../middleware/authMiddleware');

router.post('/register/guru', controller.registerGuru);
router.post('/register/siswa', controller.registerSiswa);
router.get('/classes', controller.listClasses);
router.post('/login', controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', auth, controller.logout);
router.get('/me', auth, controller.me);

module.exports = router;
