const router = require('express').Router();

router.use('/auth', require('./auth'));
router.use('/semesters', require('./semester'));
router.use('/classes', require('./class'));
router.use('/subjects', require('./subject'));
router.use('/students', require('./student'));

module.exports = router;
