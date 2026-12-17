const express = require('express');
const router = express.Router();
const {
  getAllTransaksi,
  createTransaksi,
  updateTransaksi,
  deleteTransaksi,
} = require('../controllers/transaksi.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.use(verifyToken, requireRole('pengguna'));

router.get('/', getAllTransaksi);
router.post('/', createTransaksi);
router.put('/:id', updateTransaksi);
router.delete('/:id', deleteTransaksi);

module.exports = router;