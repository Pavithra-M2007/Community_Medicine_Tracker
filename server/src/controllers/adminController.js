const { query } = require('../db');

const getStats = async (req, res, next) => {
  try {
    const [users, pharmacies, medicines, feedback] = await Promise.all([
      query('SELECT COUNT(*) FROM users'),
      query('SELECT COUNT(*) FROM pharmacies'),
      query('SELECT COUNT(*) FROM medicines'),
      query('SELECT COUNT(*) FROM feedback'),
    ]);
    const pending = await query('SELECT COUNT(*) FROM pharmacies WHERE is_approved = false');
    const recentUsers = await query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 10');
    res.json({
      stats: {
        total_users: +users.rows[0].count,
        total_pharmacies: +pharmacies.rows[0].count,
        total_medicines: +medicines.rows[0].count,
        total_feedback: +feedback.rows[0].count,
        pending_approvals: +pending.rows[0].count,
      },
      recent_users: recentUsers.rows,
    });
  } catch (err) { next(err); }
};

const approvePharmacy = async (req, res, next) => {
  try {
    const result = await query(
      'UPDATE pharmacies SET is_approved=$1 WHERE id=$2 RETURNING *',
      [req.body.approved, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Pharmacy not found' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

const manageUser = async (req, res, next) => {
  try {
    const { is_active } = req.body;
    const result = await query(
      'UPDATE users SET is_active=$1 WHERE id=$2 RETURNING id, name, email, role, is_active',
      [is_active, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role } = req.query;
    const offset = (page - 1) * limit;
    const params = [limit, offset];
    const where = role ? `WHERE role = $3` : '';
    if (role) params.push(role);
    const result = await query(
      `SELECT id, name, email, role, phone, is_active, created_at FROM users ${where} ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      params
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

const addMedicine = async (req, res, next) => {
  try {
    const { name, generic_name, manufacturer, category, dosage_form, strength, description, requires_prescription } = req.body;
    const result = await query(
      `INSERT INTO medicines (name, generic_name, manufacturer, category, dosage_form, strength, description, requires_prescription)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [name, generic_name, manufacturer, category, dosage_form, strength, description, requires_prescription]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
};

const getOutdatedInventory = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT i.*, p.name AS pharmacy_name, m.name AS medicine_name
       FROM inventory i JOIN pharmacies p ON p.id = i.pharmacy_id JOIN medicines m ON m.id = i.medicine_id
       WHERE i.last_manual_update < NOW() - INTERVAL '30 days'
       ORDER BY i.last_manual_update ASC LIMIT 50`
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

module.exports = { getStats, approvePharmacy, manageUser, getAllUsers, addMedicine, getOutdatedInventory };
