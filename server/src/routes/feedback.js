const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { submitFeedback, getFeedbackForPharmacy, submitRating } = require('../controllers/feedbackController');

router.post('/', authenticate, submitFeedback);
router.post('/rating', authenticate, submitRating);
router.get('/pharmacy/:id', getFeedbackForPharmacy);

module.exports = router;
