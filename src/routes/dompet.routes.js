const express = require('express');
const router = express.Router();
const {
  getAllDompet,
  createDompet,
  updateDompet,
  deleteDompet,
} = require('../controllers/dompet.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.use(verifyToken, requireRole('pengguna'));

router.get('/', getAllDompet);
router.post('/', createDompet);
router.put('/:id', updateDompet);
router.delete('/:id', deleteDompet);

module.exports = router;