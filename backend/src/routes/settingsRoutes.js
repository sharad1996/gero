const express = require('express');
const {
  getPublicContact,
  getShopFilters,
  getAdminContact,
  upsertAdminContact,
  getAdminShopFilters,
  saveAdminShopFilters,
} = require('../controllers/settingsController');
const { protect, allowRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/contact', protect, allowRoles('user'), getPublicContact);
router.get('/filters', protect, allowRoles('user'), getShopFilters);

router.get('/admin/contact', protect, allowRoles('admin'), getAdminContact);
router.put('/admin/contact', protect, allowRoles('admin'), upsertAdminContact);
router.get('/admin/filters', protect, allowRoles('admin'), getAdminShopFilters);
router.put('/admin/filters', protect, allowRoles('admin'), saveAdminShopFilters);

module.exports = router;
