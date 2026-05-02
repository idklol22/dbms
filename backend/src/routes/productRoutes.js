const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', productController.getAll);
router.get('/:id', productController.getById);
router.patch('/:id', verifyToken, requireRole('admin'), productController.update);

module.exports = router;
