const { query } = require('../db');
const { getAvailabilityStatus, getFeedbackScore } = require('../services/availabilityEngine');

// Haversine distance formula
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const getNearbyPharmacies = async (req, res, next) => {
  try {
    const { lat, lng, radius = 10, medicine, limit = 20 } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    let sql = `
      SELECT p.*, u.name AS owner_name,
        (6371 * acos(cos(radians($1)) * cos(radians(p.latitude)) * cos(radians(p.longitude) - radians($2)) + sin(radians($1)) * sin(radians(p.latitude)))) AS distance
      FROM pharmacies p
      LEFT JOIN users u ON u.id = p.owner_id
      WHERE p.is_approved = true AND p.is_active = true
        AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL
        AND (6371 * acos(cos(radians($1)) * cos(radians(p.latitude)) * cos(radians(p.longitude) - radians($2)) + sin(radians($1)) * sin(radians(p.latitude)))) < $3
    `;
    const params = [lat, lng, radius];

    if (medicine) {
      sql += ` AND EXISTS (
        SELECT 1 FROM inventory i JOIN medicines m ON m.id = i.medicine_id
        WHERE i.pharmacy_id = p.id AND m.name ILIKE $4
      )`;
      params.push(`%${medicine}%`);
    }

    sql += ` ORDER BY distance LIMIT $${params.length + 1}`;
    params.push(limit);

    const result = await query(sql, params);
    res.json(result.rows);
  } catch (err) { next(err); }
};

const getPharmacyById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ph = await query(
      `SELECT p.*, u.name AS owner_name FROM pharmacies p LEFT JOIN users u ON u.id = p.owner_id WHERE p.id = $1`,
      [id]
    );
    if (!ph.rows[0]) return res.status(404).json({ error: 'Pharmacy not found' });

    const inventory = await query(
      `SELECT i.*, m.name AS medicine_name, m.generic_name, m.category, m.dosage_form, m.strength, m.requires_prescription
       FROM inventory i JOIN medicines m ON m.id = i.medicine_id
       WHERE i.pharmacy_id = $1 ORDER BY m.name`,
      [id]
    );

    const enriched = await Promise.all(
      inventory.rows.map(async (inv) => {
        const feedbackScore = await getFeedbackScore(query, id, inv.medicine_id);
        return { ...inv, availability: getAvailabilityStatus(inv, feedbackScore) };
      })
    );

    res.json({ pharmacy: ph.rows[0], inventory: enriched });
  } catch (err) { next(err); }
};

const getAllPharmacies = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, city, approved } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions = [];
    const params = [];

    if (city) { params.push(`%${city}%`); conditions.push(`p.city ILIKE $${params.length}`); }
    if (approved !== undefined) { params.push(approved === 'true'); conditions.push(`p.is_approved = $${params.length}`); }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
    const filterParams = [...params];
    params.push(parseInt(limit), offset);

    const result = await query(
      `SELECT p.*, u.name AS owner_name FROM pharmacies p LEFT JOIN users u ON u.id = p.owner_id ${where} ORDER BY p.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    const count = await query(`SELECT COUNT(*) FROM pharmacies p ${where}`, filterParams);
    res.json({ pharmacies: result.rows, total: +count.rows[0].count, page: +page });
  } catch (err) { next(err); }
};

// Pharmacy owner: register pharmacy
const createPharmacy = async (req, res, next) => {
  try {
    const { name, address, city, state, pincode, phone, email, latitude, longitude, license_number } = req.body;
    if (!name?.trim() || !address?.trim() || !city?.trim()) {
      return res.status(400).json({ error: 'name, address and city are required' });
    }

    const existing = await query('SELECT id FROM pharmacies WHERE owner_id = $1 LIMIT 1', [req.user.id]);
    if (existing.rows[0]) {
      const updated = await query(
        `UPDATE pharmacies
         SET name=$1, address=$2, city=$3, state=$4, pincode=$5, phone=$6, email=$7, latitude=$8, longitude=$9, license_number=$10
         WHERE owner_id=$11
         RETURNING *`,
        [name, address, city, state, pincode, phone, email, latitude || null, longitude || null, license_number || null, req.user.id]
      );
      return res.json(updated.rows[0]);
    }

    const result = await query(
      `INSERT INTO pharmacies (owner_id, name, address, city, state, pincode, phone, email, latitude, longitude, license_number)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [req.user.id, name, address, city, state, pincode, phone, email, latitude || null, longitude || null, license_number || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
};

const updatePharmacy = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ph = await query('SELECT owner_id FROM pharmacies WHERE id = $1', [id]);
    if (!ph.rows[0]) return res.status(404).json({ error: 'Not found' });
    if (ph.rows[0].owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const { name, address, city, state, pincode, phone, email, latitude, longitude, operating_hours } = req.body;
    const result = await query(
      `UPDATE pharmacies SET name=$1,address=$2,city=$3,state=$4,pincode=$5,phone=$6,email=$7,latitude=$8,longitude=$9,operating_hours=$10 WHERE id=$11 RETURNING *`,
      [name, address, city, state, pincode, phone, email, latitude, longitude, JSON.stringify(operating_hours), id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

const getMyPharmacy = async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM pharmacies WHERE owner_id = $1', [req.user.id]);
    res.json(result.rows[0] || null);
  } catch (err) { next(err); }
};

module.exports = { getNearbyPharmacies, getPharmacyById, getAllPharmacies, createPharmacy, updatePharmacy, getMyPharmacy };
