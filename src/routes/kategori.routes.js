const express = require('express');
const router = express.Router();
const {
  getAllKategori,
  createKategori,
  updateKategori,
  deleteKategori,
} = require('../controllers/kategori.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.use(verifyToken);

router.get('/', getAllKategori);
router.post('/', requireRole('admin'), createKategori);
router.put('/:id', requireRole('admin'), updateKategori);
router.delete('/:id', requireRole('admin'), deleteKategori);

module.exports = router;