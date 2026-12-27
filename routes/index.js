const router = require('express').Router();

router.use('/auth', require('./auth'));
router.use('/semesters', require('./semester'));
router.use('/classes', require('./class'));
router.use('/subjects', require('./subject'));
router.use('/students', require('./student'));

router.use('/grades', require('./grade'));
router.use(require('./report'));
router.use('/chatbot', require('./chatbot'));

module.exports = router;
