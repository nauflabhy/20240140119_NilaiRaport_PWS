const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const controller = require('../controller/chatbotController');

router.post('/', auth, controller.chat);

module.exports = router;
