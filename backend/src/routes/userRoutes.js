const express = require('express');
const { getMyProfile, updateMyProfile } = require('../controllers/userController');
const { protect, allowRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/me', protect, allowRoles('user'), getMyProfile);
router.patch('/me', protect, allowRoles('user'), updateMyProfile);

module.exports = router;
