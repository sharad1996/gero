const db = require('../config/db');
const { DEFAULT_SHOP_FILTERS, normalizeFilters } = require('../utils/defaultShopFilters');

const emptyContact = {
  phone: '',
  email: '',
  address_text: '',
  support_hours: '',
  extra_note: '',
};

const getOrgContact = async (organizationId) => {
  const result = await db.query(
    'SELECT phone, email, address_text, support_hours, extra_note, updated_at FROM organization_contact WHERE organization_id = $1',
    [organizationId]
  );
  return result.rows[0] || emptyContact;
};

const getOrgFiltersJson = async (organizationId) => {
  const result = await db.query(
    'SELECT filters_json FROM organization_shop_filters WHERE organization_id = $1',
    [organizationId]
  );
  if (!result.rows.length) return DEFAULT_SHOP_FILTERS;
  return normalizeFilters(result.rows[0].filters_json);
};

const getPublicContact = async (req, res) => {
  try {
    const contact = await getOrgContact(req.user.organizationId);
    return res.json({ contact });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getShopFilters = async (req, res) => {
  try {
    const filters = await getOrgFiltersJson(req.user.organizationId);
    const enabled = filters.filter((f) => f.enabled);
    return res.json({ filters: enabled });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getAdminContact = async (req, res) => {
  try {
    const contact = await getOrgContact(req.user.organizationId);
    return res.json({ contact });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const upsertAdminContact = async (req, res) => {
  const { phone, email, addressText, supportHours, extraNote } = req.body;

  try {
    const result = await db.query(
      `INSERT INTO organization_contact (organization_id, phone, email, address_text, support_hours, extra_note, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       ON CONFLICT (organization_id) DO UPDATE SET
         phone = EXCLUDED.phone,
         email = EXCLUDED.email,
         address_text = EXCLUDED.address_text,
         support_hours = EXCLUDED.support_hours,
         extra_note = EXCLUDED.extra_note,
         updated_at = NOW()
       RETURNING phone, email, address_text, support_hours, extra_note, updated_at`,
      [
        req.user.organizationId,
        phone ? String(phone).trim() : null,
        email ? String(email).trim() : null,
        addressText ? String(addressText).trim() : null,
        supportHours ? String(supportHours).trim() : null,
        extraNote ? String(extraNote).trim() : null,
      ]
    );

    return res.json({ message: 'Contact details saved', contact: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getAdminShopFilters = async (req, res) => {
  try {
    const filters = await getOrgFiltersJson(req.user.organizationId);
    return res.json({ filters });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const saveAdminShopFilters = async (req, res) => {
  const { filters } = req.body;

  if (!Array.isArray(filters)) {
    return res.status(400).json({ message: 'filters array is required' });
  }

  const normalized = normalizeFilters(filters);

  try {
    await db.query(
      `INSERT INTO organization_shop_filters (organization_id, filters_json, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (organization_id) DO UPDATE SET
         filters_json = EXCLUDED.filters_json,
         updated_at = NOW()`,
      [req.user.organizationId, JSON.stringify(normalized)]
    );

    return res.json({ message: 'Shop filters saved', filters: normalized });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getPublicContact,
  getShopFilters,
  getAdminContact,
  upsertAdminContact,
  getAdminShopFilters,
  saveAdminShopFilters,
};
