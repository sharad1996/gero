const express = require('express');
const { createRazorpayOrder, verifyRazorpayPayment } = require('../controllers/paymentController');
const { protect, allowRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/razorpay/create-order', protect, allowRoles('user'), createRazorpayOrder);
router.post('/razorpay/verify', protect, allowRoles('user'), verifyRazorpayPayment);

module.exports = router;
