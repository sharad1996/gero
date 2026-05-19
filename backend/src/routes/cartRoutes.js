const express = require('express');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
} = require('../controllers/cartController');
const { protect, allowRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, allowRoles('user'), getCart);
router.post('/items', protect, allowRoles('user'), addToCart);
router.patch('/items/:productId', protect, allowRoles('user'), updateCartItem);
router.delete('/items/:productId', protect, allowRoles('user'), removeCartItem);

module.exports = router;
