const express = require('express');
const { createOrder, checkoutFromCart, listMyOrders } = require('../controllers/orderController');
const { protect, allowRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, allowRoles('user'), createOrder);
router.post('/checkout', protect, allowRoles('user'), checkoutFromCart);
router.get('/mine', protect, allowRoles('user'), listMyOrders);

module.exports = router;
