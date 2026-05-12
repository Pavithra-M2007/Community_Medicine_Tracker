/**
 * Smart Medicine Availability Estimation Engine
 * Formula: Remaining = InitialStock - (DaysPassed × AvgDailySales)
 */

const STALE_THRESHOLD_DAYS = 30;

function daysSince(date) {
  return Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
}

function estimateStock(inventory) {
  const { initial_stock, avg_daily_sales, last_manual_update, manually_marked_out } = inventory;
  if (manually_marked_out) return { estimated: 0, status: 'out_of_stock', confidence: 95 };

  const days = daysSince(last_manual_update);
  const base = parseFloat(initial_stock || 0);
  const estimated = Math.max(0, base - days * parseFloat(avg_daily_sales || 1));
  return { estimated: Math.round(estimated), days };
}

function getAvailabilityStatus(inventory, feedbackScore = null) {
  const { initial_stock, manually_marked_out, last_manual_update, expiry_date } = inventory;
  const days = daysSince(last_manual_update);

  if (manually_marked_out) return { status: 'out_of_stock', label: 'Out of Stock', color: 'red', confidence: 95 };
  if (days > STALE_THRESHOLD_DAYS) return { status: 'data_outdated', label: 'Data Outdated', color: 'gray', confidence: 20 };
  if (expiry_date && new Date(expiry_date) < new Date()) return { status: 'expired', label: 'Expired', color: 'red', confidence: 90 };

  const { estimated } = estimateStock(inventory);

  let status, label, color, confidence;

  if (estimated <= 5) {
    status = 'likely_out'; label = 'Likely Out of Stock'; color = 'orange'; confidence = 70;
  } else if (estimated <= 20) {
    status = 'low_stock'; label = 'Low Stock'; color = 'yellow'; confidence = 80;
  } else {
    status = 'available'; label = 'Available'; color = 'green'; confidence = 90;
  }

  // Adjust confidence based on data freshness
  confidence = Math.max(20, confidence - Math.floor(days / 3));

  // Adjust based on user feedback
  if (feedbackScore !== null) {
    if (feedbackScore < 0.4 && status === 'available') {
      status = 'likely_out'; label = 'Likely Out of Stock'; color = 'orange';
      confidence = Math.min(confidence, 60);
    } else if (feedbackScore > 0.7) {
      confidence = Math.min(100, confidence + 10);
    }
  }

  return { status, label, color, confidence, estimated, days_since_update: days };
}

async function getFeedbackScore(db, pharmacyId, medicineId) {
  // db can be the pool itself or an object with a query method
  const queryFn = typeof db === 'function' ? db : db.query.bind(db);
  const result = await queryFn(
    `SELECT 
      COUNT(*) FILTER (WHERE was_available = true) AS positive,
      COUNT(*) AS total
     FROM feedback 
     WHERE pharmacy_id = $1 AND medicine_id = $2 
     AND created_at > NOW() - INTERVAL '7 days'`,
    [pharmacyId, medicineId]
  );
  const { positive, total } = result.rows[0];
  if (parseInt(total) < 3) return null;
  return parseFloat(positive) / parseFloat(total);
}

module.exports = { getAvailabilityStatus, estimateStock, getFeedbackScore, daysSince };
