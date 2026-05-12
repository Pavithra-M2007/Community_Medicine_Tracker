const { query } = require('../db');

const submitFeedback = async (req, res, next) => {
  try {
    const { pharmacy_id, medicine_id, was_available, comment } = req.body;
    const result = await query(
      'INSERT INTO feedback (user_id, pharmacy_id, medicine_id, was_available, comment) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [req.user.id, pharmacy_id, medicine_id, was_available, comment]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
};

const getFeedbackForPharmacy = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await query(
      `SELECT f.*, u.name AS user_name, m.name AS medicine_name
       FROM feedback f
       LEFT JOIN users u ON u.id = f.user_id
       JOIN medicines m ON m.id = f.medicine_id
       WHERE f.pharmacy_id = $1 ORDER BY f.created_at DESC LIMIT 50`,
      [id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
};

const submitRating = async (req, res, next) => {
  try {
    const { pharmacy_id, score, review } = req.body;
    const result = await query(
      `INSERT INTO ratings (user_id, pharmacy_id, score, review) VALUES ($1,$2,$3,$4)
       ON CONFLICT (user_id, pharmacy_id) DO UPDATE SET score=$3, review=$4 RETURNING *`,
      [req.user.id, pharmacy_id, score, review]
    );
    // Update pharmacy avg rating
    await query(
      `UPDATE pharmacies SET rating = (SELECT AVG(score) FROM ratings WHERE pharmacy_id = $1),
       total_ratings = (SELECT COUNT(*) FROM ratings WHERE pharmacy_id = $1) WHERE id = $1`,
      [pharmacy_id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

module.exports = { submitFeedback, getFeedbackForPharmacy, submitRating };
