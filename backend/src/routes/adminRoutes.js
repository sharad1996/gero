const express = require('express');
const { listOrgOrders, getAnalytics } = require('../controllers/adminController');
const { protect, allowRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/orders', protect, allowRoles('admin'), listOrgOrders);
router.get('/analytics', protect, allowRoles('admin'), getAnalytics);

module.exports = router;
