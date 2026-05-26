const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { signToken } = require('../utils/jwt');

const normalizeCode = (value) => String(value || '').trim().toLowerCase();
const normalizeEmail = (value) => String(value || '').trim().toLowerCase();

const createAdminWithOrganization = async (req, res) => {
  const {
    organizationName,
    organizationCode,
    productType,
    adminName,
    adminEmail,
    adminPassword,
  } = req.body;

  if (!organizationName || !organizationCode || !productType || !adminName || !adminEmail || !adminPassword) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const orgCode = normalizeCode(organizationCode);
    const adminEmailNormalized = normalizeEmail(adminEmail);

    const existingOrg = await db.query('SELECT id FROM organizations WHERE code = $1', [orgCode]);
    if (existingOrg.rows.length) {
      return res.status(409).json({ message: 'Organization code already exists' });
    }

    const existingAdmin = await db.query('SELECT id FROM users WHERE email = $1', [adminEmailNormalized]);
    if (existingAdmin.rows.length) {
      return res.status(409).json({ message: 'Admin email already exists' });
    }

    const orgInsert = await db.query(
      'INSERT INTO organizations (name, code, primary_product_type) VALUES ($1, $2, $3) RETURNING id, name, code, primary_product_type',
      [organizationName.trim(), orgCode, productType.trim()]
    );

    const passwordHash = await bcrypt.hash(adminPassword, 10);

    const adminInsert = await db.query(
      'INSERT INTO users (organization_id, role, full_name, email, password_hash) VALUES ($1, $2, $3, $4, $5) RETURNING id, organization_id, role, full_name, email',
      [orgInsert.rows[0].id, 'admin', adminName.trim(), adminEmailNormalized, passwordHash]
    );

    const token = signToken({
      id: adminInsert.rows[0].id,
      organizationId: adminInsert.rows[0].organization_id,
      role: 'admin',
    });

    return res.status(201).json({
      message: 'Organization and admin created successfully',
      token,
      user: adminInsert.rows[0],
      organization: orgInsert.rows[0],
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const adminLogin = async (req, res) => {
  const { organizationCode, email, password } = req.body;

  if (!organizationCode || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const orgCode = normalizeCode(organizationCode);
    const emailNormalized = normalizeEmail(email);

    const result = await db.query(
      `SELECT u.id, u.organization_id, u.role, u.full_name, u.email, u.password_hash, o.code AS organization_code
       FROM users u
       JOIN organizations o ON o.id = u.organization_id
       WHERE u.email = $1 AND u.role = 'admin' AND o.code = $2`,
      [emailNormalized, orgCode]
    );

    if (!result.rows.length) {
      return res.status(401).json({ message: 'Invalid credentials or organization' });
    }

    const admin = result.rows[0];
    const isPasswordValid = await bcrypt.compare(password, admin.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken({
      id: admin.id,
      organizationId: admin.organization_id,
      role: admin.role,
    });

    return res.json({
      message: 'Admin login successful',
      token,
      user: {
        id: admin.id,
        full_name: admin.full_name,
        email: admin.email,
        role: admin.role,
        organization_id: admin.organization_id,
        organization_code: admin.organization_code,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const userRegister = async (req, res) => {
  const { organizationCode, fullName, email, phone, password, address } = req.body;

  if (!organizationCode || !fullName || !email || !password) {
    return res.status(400).json({ message: 'Organization code, name, email, and password are required' });
  }

  try {
    const orgCode = normalizeCode(organizationCode);
    const emailNormalized = normalizeEmail(email);

    const org = await db.query('SELECT id, code FROM organizations WHERE code = $1', [orgCode]);

    if (!org.rows.length) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    const existingUser = await db.query(
      'SELECT id FROM users WHERE email = $1 AND organization_id = $2',
      [emailNormalized, org.rows[0].id]
    );

    if (existingUser.rows.length) {
      return res.status(409).json({ message: 'User already exists in this organization' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const userInsert = await db.query(
      'INSERT INTO users (organization_id, role, full_name, email, phone, address, password_hash) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, organization_id, role, full_name, email, phone, address',
      [
        org.rows[0].id,
        'user',
        fullName.trim(),
        emailNormalized,
        phone ? phone.trim() : null,
        address ? String(address).trim() : null,
        passwordHash,
      ]
    );

    return res.status(201).json({
      message: 'User registered successfully',
      user: userInsert.rows[0],
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const userLogin = async (req, res) => {
  const { organizationCode, email, password } = req.body;

  if (!organizationCode || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const orgCode = normalizeCode(organizationCode);
    const emailNormalized = normalizeEmail(email);

    const result = await db.query(
      `SELECT u.id, u.organization_id, u.role, u.full_name, u.email, u.phone, u.address, u.password_hash, o.code AS organization_code
       FROM users u
       JOIN organizations o ON o.id = u.organization_id
       WHERE u.email = $1 AND u.role = 'user' AND o.code = $2`,
      [emailNormalized, orgCode]
    );

    if (!result.rows.length) {
      return res.status(401).json({ message: 'Invalid credentials or organization' });
    }

    const user = result.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken({
      id: user.id,
      organizationId: user.organization_id,
      role: user.role,
    });

    return res.json({
      message: 'User login successful',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        organization_id: user.organization_id,
        organization_code: user.organization_code,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createAdminWithOrganization,
  adminLogin,
  userRegister,
  userLogin,
};
