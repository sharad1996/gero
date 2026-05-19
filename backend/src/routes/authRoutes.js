const express = require('express');
const {
  createAdminWithOrganization,
  adminLogin,
  userRegister,
  userLogin,
} = require('../controllers/authController');

const router = express.Router();

router.post('/admin/register', createAdminWithOrganization);
router.post('/admin/login', adminLogin);
router.post('/user/register', userRegister);
router.post('/user/login', userLogin);

module.exports = router;
