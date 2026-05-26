const db = require('../config/db');

const getMyProfile = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT u.id, u.full_name, u.email, u.phone, u.address, u.created_at,
              o.name AS organization_name, o.code AS organization_code
       FROM users u
       JOIN organizations o ON o.id = u.organization_id
       WHERE u.id = $1 AND u.role = 'user'`,
      [req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({ profile: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateMyProfile = async (req, res) => {
  const { fullName, phone, address } = req.body;

  if (!fullName || !String(fullName).trim()) {
    return res.status(400).json({ message: 'Full name is required' });
  }

  try {
    const result = await db.query(
      `UPDATE users
       SET full_name = $1,
           phone = $2,
           address = $3
       WHERE id = $4 AND role = 'user'
       RETURNING id, full_name, email, phone, address, created_at`,
      [
        String(fullName).trim(),
        phone ? String(phone).trim() : null,
        address ? String(address).trim() : null,
        req.user.id,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({ message: 'Profile updated', profile: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getMyProfile, updateMyProfile };
