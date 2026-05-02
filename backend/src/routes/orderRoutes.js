const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', verifyToken, requireRole('customer'), orderController.placeOrder);
router.get('/', verifyToken, orderController.getOrders);
router.get('/delivery-tasks', verifyToken, requireRole('delivery'), orderController.getDeliveryTasks);
router.get('/:id', verifyToken, orderController.getOrderById);
router.patch('/:id/status', verifyToken, requireRole('delivery', 'admin'), orderController.updateStatus);

module.exports = router;
