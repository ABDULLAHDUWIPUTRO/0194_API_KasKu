const express = require('express');
const router = express.Router();
const { getRingkasan } = require('../controllers/ringkasan.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.use(verifyToken, requireRole('pengguna'));
router.get('/', getRingkasan);

module.exports = router;