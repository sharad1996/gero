const express = require('express');
const {
  createProduct,
  listProductsForOrganization,
  listPublicProductsByOrgCode,
  deleteProduct,
} = require('../controllers/productController');
const { getProductDetail, createColorVariant } = require('../controllers/productVariantController');
const { protect, allowRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/public/:orgCode', listPublicProductsByOrgCode);
router.get('/', protect, listProductsForOrganization);
router.get('/:id/detail', protect, getProductDetail);
router.post('/:id/variants', protect, allowRoles('admin'), upload.array('images', 8), createColorVariant);
router.post('/', protect, allowRoles('admin'), upload.array('images', 8), createProduct);
router.delete('/:id', protect, allowRoles('admin'), deleteProduct);

module.exports = router;
