const express = require('express');
const {
  createProduct,
  listProductsForOrganization,
  listPublicProductsByOrgCode,
  deleteProduct,
} = require('../controllers/productController');
const { protect, allowRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/public/:orgCode', listPublicProductsByOrgCode);
router.get('/', protect, listProductsForOrganization);
router.post('/', protect, allowRoles('admin'), upload.array('images', 8), createProduct);
router.delete('/:id', protect, allowRoles('admin'), deleteProduct);

module.exports = router;
