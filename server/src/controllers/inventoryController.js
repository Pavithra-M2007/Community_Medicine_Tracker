const { query } = require('../db');
const { getAvailabilityStatus, getFeedbackScore } = require('../services/availabilityEngine');
const csv = require('csv-parser');
const { Readable } = require('stream');

const getOwnerPharmacy = async (ownerId) => {
  const pharmacy = await query('SELECT id FROM pharmacies WHERE owner_id = $1', [ownerId]);
  return pharmacy.rows[0]?.id || null;
};

const sanitizeNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const upsertMedicineInventory = async ({ pharmacyId, medicineId, initialStock, avgDailySales, price, expiryDate, unit, notes }) => {
  const result = await query(
    `INSERT INTO inventory (pharmacy_id, medicine_id, initial_stock, current_stock, avg_daily_sales, price, expiry_date, unit, notes, last_manual_update, manually_marked_out, is_available)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), false, true)
     ON CONFLICT (pharmacy_id, medicine_id) DO UPDATE SET
       initial_stock = $3,
       current_stock = $4,
       avg_daily_sales = $5,
       price = $6,
       expiry_date = $7,
       unit = $8,
       notes = $9,
       is_available = true,
       manually_marked_out = false,
       last_manual_update = NOW()
     RETURNING *`,
    [pharmacyId, medicineId, initialStock, initialStock, avgDailySales, price, expiryDate, unit, notes]
  );
  return result.rows[0];
};

const resolveMedicineId = async (payload) => {
  if (payload.medicine_id) return payload.medicine_id;

  const medicineName = payload.medicine_name?.trim();
  if (!medicineName) return null;

  const existing = await query('SELECT id FROM medicines WHERE LOWER(name) = LOWER($1) LIMIT 1', [medicineName]);
  if (existing.rows[0]) return existing.rows[0].id;

  const created = await query(
    `INSERT INTO medicines (name, category, generic_name, dosage_form, strength, manufacturer)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [
      medicineName,
      payload.category?.trim() || 'General',
      payload.generic_name?.trim() || null,
      payload.dosage_form?.trim() || 'Tablet',
      payload.strength?.trim() || null,
      payload.manufacturer?.trim() || null,
    ]
  );
  return created.rows[0].id;
};

const getInventory = async (req, res, next) => {
  try {
    const pharmacyId = await getOwnerPharmacy(req.user.id);
    if (!pharmacyId) return res.status(404).json({ error: 'No pharmacy found' });

    const result = await query(
      `SELECT i.*, m.name AS medicine_name, m.generic_name, m.category, m.dosage_form, m.strength
       FROM inventory i JOIN medicines m ON m.id = i.medicine_id
       WHERE i.pharmacy_id = $1 ORDER BY m.name`,
      [pharmacyId]
    );

    const enriched = await Promise.all(
      result.rows.map(async (inv) => {
        const feedbackScore = await getFeedbackScore(query, pharmacyId, inv.medicine_id);
        return { ...inv, availability: getAvailabilityStatus(inv, feedbackScore) };
      })
    );
    res.json(enriched);
  } catch (err) { next(err); }
};

const upsertInventory = async (req, res, next) => {
  try {
    const pharmacyId = await getOwnerPharmacy(req.user.id);
    if (!pharmacyId) return res.status(404).json({ error: 'No pharmacy found' });

    const medicineId = await resolveMedicineId(req.body);
    if (!medicineId) return res.status(400).json({ error: 'medicine_id or medicine_name is required' });

    const initialStock = Math.max(0, Math.floor(sanitizeNumber(req.body.initial_stock, 0)));
    const avgDailySales = Math.max(0, sanitizeNumber(req.body.avg_daily_sales, 1));
    const price = req.body.price !== undefined && req.body.price !== '' ? Math.max(0, sanitizeNumber(req.body.price, 0)) : null;
    const expiryDate = req.body.expiry_date || null;
    const unit = req.body.unit?.trim() || 'units';
    const notes = req.body.notes?.trim() || null;

    if (initialStock < 0) return res.status(400).json({ error: 'initial_stock cannot be negative' });
    if (avgDailySales < 0) return res.status(400).json({ error: 'avg_daily_sales cannot be negative' });

    const inventory = await upsertMedicineInventory({
      pharmacyId,
      medicineId,
      initialStock,
      avgDailySales,
      price,
      expiryDate,
      unit,
      notes,
    });
    res.json(inventory);
  } catch (err) { next(err); }
};

const updateInventory = async (req, res, next) => {
  try {
    const pharmacyId = await getOwnerPharmacy(req.user.id);
    if (!pharmacyId) return res.status(404).json({ error: 'No pharmacy found' });

    const medicineId = req.params.medicineId;
    const existing = await query('SELECT id FROM inventory WHERE pharmacy_id = $1 AND medicine_id = $2', [pharmacyId, medicineId]);
    if (!existing.rows[0]) return res.status(404).json({ error: 'Inventory item not found' });

    const initialStock = Math.max(0, Math.floor(sanitizeNumber(req.body.initial_stock, 0)));
    const avgDailySales = Math.max(0, sanitizeNumber(req.body.avg_daily_sales, 1));
    const price = req.body.price !== undefined && req.body.price !== '' ? Math.max(0, sanitizeNumber(req.body.price, 0)) : null;
    const expiryDate = req.body.expiry_date || null;
    const unit = req.body.unit?.trim() || 'units';
    const notes = req.body.notes?.trim() || null;

    const result = await query(
      `UPDATE inventory
       SET initial_stock = $3,
           current_stock = $3,
           avg_daily_sales = $4,
           price = $5,
           expiry_date = $6,
           unit = $7,
           notes = $8,
           is_available = true,
           manually_marked_out = false,
           last_manual_update = NOW()
       WHERE pharmacy_id = $1 AND medicine_id = $2
       RETURNING *`,
      [pharmacyId, medicineId, initialStock, avgDailySales, price, expiryDate, unit, notes]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

const deleteInventory = async (req, res, next) => {
  try {
    const pharmacyId = await getOwnerPharmacy(req.user.id);
    if (!pharmacyId) return res.status(404).json({ error: 'No pharmacy found' });

    const deleted = await query(
      'DELETE FROM inventory WHERE pharmacy_id = $1 AND medicine_id = $2 RETURNING id',
      [pharmacyId, req.params.medicineId]
    );
    if (!deleted.rows[0]) return res.status(404).json({ error: 'Inventory item not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
};

const setAvailability = async (req, res, next) => {
  try {
    const pharmacyId = await getOwnerPharmacy(req.user.id);
    if (!pharmacyId) return res.status(404).json({ error: 'No pharmacy found' });

    const { available } = req.body;
    if (typeof available !== 'boolean') return res.status(400).json({ error: 'available must be boolean' });

    const result = await query(
      `UPDATE inventory
       SET manually_marked_out = $3,
           is_available = $4,
           current_stock = CASE WHEN $4 THEN GREATEST(COALESCE(current_stock, 0), 1) ELSE 0 END,
           last_manual_update = NOW()
       WHERE pharmacy_id = $1 AND medicine_id = $2
       RETURNING *`,
      [pharmacyId, req.params.medicineId, !available, available]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Inventory item not found' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

const markOutOfStock = async (req, res, next) => {
  try {
    const pharmacyId = await getOwnerPharmacy(req.user.id);
    if (!pharmacyId) return res.status(404).json({ error: 'No pharmacy found' });

    const result = await query(
      `UPDATE inventory SET manually_marked_out=true, is_available=false, current_stock=0, last_manual_update=NOW()
       WHERE pharmacy_id=$1 AND medicine_id=$2 RETURNING *`,
      [pharmacyId, req.params.medicineId]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Inventory item not found' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

const bulkUploadCSV = async (req, res, next) => {
  try {
    const pharmacy = await query('SELECT id FROM pharmacies WHERE owner_id = $1', [req.user.id]);
    if (!pharmacy.rows[0]) return res.status(404).json({ error: 'No pharmacy found' });
    const pharmacyId = pharmacy.rows[0].id;

    if (!req.file) return res.status(400).json({ error: 'CSV file required' });

    const results = [];
    const stream = Readable.from(req.file.buffer.toString());
    stream.pipe(csv())
      .on('data', (row) => results.push(row))
      .on('end', async () => {
        let inserted = 0, errors = [];
        for (const row of results) {
          try {
            const med = await query('SELECT id FROM medicines WHERE name ILIKE $1', [row.medicine_name?.trim()]);
            if (!med.rows[0]) { errors.push(`Medicine not found: ${row.medicine_name}`); continue; }
            const stockVal = +row.stock || 0;
            await query(
              `INSERT INTO inventory (pharmacy_id, medicine_id, initial_stock, current_stock, avg_daily_sales, price, last_manual_update)
               VALUES ($1, $2, $3, $4, $5, $6, NOW())
               ON CONFLICT (pharmacy_id, medicine_id) DO UPDATE SET
                 initial_stock = $3, current_stock = $4, avg_daily_sales = $5, price = $6, last_manual_update = NOW()`,
              [pharmacyId, med.rows[0].id, stockVal, stockVal, +row.avg_daily_sales || 1, +row.price || 0]
            );
            inserted++;
          } catch (e) { errors.push(e.message); }
        }
        res.json({ inserted, errors });
      });
  } catch (err) { next(err); }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const pharmacy = await query('SELECT * FROM pharmacies WHERE owner_id = $1', [req.user.id]);
    if (!pharmacy.rows[0]) return res.status(404).json({ error: 'No pharmacy found' });
    const pharmacyId = pharmacy.rows[0].id;

    const [totalMeds, feedback, ratings] = await Promise.all([
      query('SELECT COUNT(*) FROM inventory WHERE pharmacy_id = $1', [pharmacyId]),
      query('SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE was_available) AS positive FROM feedback WHERE pharmacy_id = $1', [pharmacyId]),
      query('SELECT AVG(score) AS avg, COUNT(*) AS count FROM ratings WHERE pharmacy_id = $1', [pharmacyId]),
    ]);

    const inventoryRes = await query(
      `SELECT i.*, m.name AS medicine_name
       FROM inventory i
       JOIN medicines m ON m.id = i.medicine_id
       WHERE i.pharmacy_id = $1
       ORDER BY i.last_manual_update DESC`,
      [pharmacyId]
    );
    const availabilityList = inventoryRes.rows.map((row) => getAvailabilityStatus(row));
    const lowStockCount = availabilityList.filter((s) => s.status === 'low_stock').length;
    const likelyOutCount = availabilityList.filter((s) => ['likely_out', 'out_of_stock'].includes(s.status)).length;
    const outdatedCount = availabilityList.filter((s) => s.status === 'data_outdated').length;

    res.json({
      pharmacy: pharmacy.rows[0],
      stats: {
        total_medicines: +totalMeds.rows[0].count,
        total_feedback: +feedback.rows[0].total,
        positive_feedback: +feedback.rows[0].positive,
        avg_rating: parseFloat(ratings.rows[0].avg || 0).toFixed(1),
        total_ratings: +ratings.rows[0].count,
        low_stock_count: lowStockCount,
        likely_out_count: likelyOutCount,
        outdated_count: outdatedCount,
      },
      recent_updates: inventoryRes.rows.slice(0, 6).map((item) => ({
        medicine_id: item.medicine_id,
        medicine_name: item.medicine_name,
        last_manual_update: item.last_manual_update,
      })),
    });
  } catch (err) { next(err); }
};

module.exports = {
  getInventory,
  upsertInventory,
  updateInventory,
  deleteInventory,
  setAvailability,
  markOutOfStock,
  bulkUploadCSV,
  getDashboardStats,
};
