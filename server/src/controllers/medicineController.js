const { query } = require('../db');
const { getAvailabilityStatus, getFeedbackScore } = require('../services/availabilityEngine');

const searchMedicines = async (req, res, next) => {
  try {
    const { q = '', category, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let sql, params;
    if (category) {
      sql = `SELECT m.*, COUNT(i.id) AS pharmacy_count
             FROM medicines m
             LEFT JOIN inventory i ON i.medicine_id = m.id
             WHERE (
               to_tsvector('english', m.name) @@ plainto_tsquery('english', $1)
               OR to_tsvector('english', COALESCE(m.generic_name,'')) @@ plainto_tsquery('english', $1)
               OR m.name ILIKE $2
             )
             AND m.category = $3
             GROUP BY m.id
             ORDER BY m.name
             LIMIT $4 OFFSET $5`;
      params = [q || ' ', `%${q}%`, category, parseInt(limit), offset];
    } else {
      sql = `SELECT m.*, COUNT(i.id) AS pharmacy_count
             FROM medicines m
             LEFT JOIN inventory i ON i.medicine_id = m.id
             WHERE (
               to_tsvector('english', m.name) @@ plainto_tsquery('english', $1)
               OR to_tsvector('english', COALESCE(m.generic_name,'')) @@ plainto_tsquery('english', $1)
               OR m.name ILIKE $2
             )
             GROUP BY m.id
             ORDER BY m.name
             LIMIT $3 OFFSET $4`;
      params = [q || ' ', `%${q}%`, parseInt(limit), offset];
    }

    const result = await query(sql, params);
    res.json({ medicines: result.rows, page: +page });
  } catch (err) { next(err); }
};

const getMedicineById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const med = await query('SELECT * FROM medicines WHERE id = $1', [id]);
    if (!med.rows[0]) return res.status(404).json({ error: 'Medicine not found' });

    const inventory = await query(
      `SELECT i.*, i.pharmacy_id,
              p.name AS pharmacy_name, p.address, p.latitude, p.longitude, p.phone, p.rating
       FROM inventory i
       JOIN pharmacies p ON p.id = i.pharmacy_id
       WHERE i.medicine_id = $1 AND p.is_approved = true AND p.is_active = true`,
      [id]
    );

    const enriched = await Promise.all(
      inventory.rows.map(async (inv) => {
        const feedbackScore = await getFeedbackScore(query, inv.pharmacy_id, id);
        const availability = getAvailabilityStatus(inv, feedbackScore);
        return { ...inv, availability };
      })
    );

    res.json({ medicine: med.rows[0], pharmacies: enriched });
  } catch (err) { next(err); }
};

const getCategories = async (req, res, next) => {
  try {
    const result = await query('SELECT DISTINCT category FROM medicines WHERE category IS NOT NULL ORDER BY category');
    res.json(result.rows.map(r => r.category));
  } catch (err) { next(err); }
};

module.exports = { searchMedicines, getMedicineById, getCategories };
