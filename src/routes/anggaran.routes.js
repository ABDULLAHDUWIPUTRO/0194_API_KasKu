const express = require('express');
const router = express.Router();
const {
  getAllAnggaran,
  createAnggaran,
  updateAnggaran,
  deleteAnggaran,
} = require('../controllers/anggaran.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.use(verifyToken, requireRole('pengguna'));

router.get('/', getAllAnggaran);
router.post('/', createAnggaran);
router.put('/:id', updateAnggaran);
router.delete('/:id', deleteAnggaran);

module.exports = router;