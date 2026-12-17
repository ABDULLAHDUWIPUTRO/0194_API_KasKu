const express = require('express');
const router = express.Router();
const {
  getAllTarget,
  createTarget,
  updateTarget,
  deleteTarget,
} = require('../controllers/target.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.use(verifyToken, requireRole('pengguna'));

router.get('/', getAllTarget);
router.post('/', createTarget);
router.put('/:id', updateTarget);
router.delete('/:id', deleteTarget);

module.exports = router;