const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { getNearbyPharmacies, getPharmacyById, getAllPharmacies, createPharmacy, updatePharmacy, getMyPharmacy } = require('../controllers/pharmacyController');

router.get('/nearby', getNearbyPharmacies);
router.get('/my', authenticate, authorize('pharmacy_owner'), getMyPharmacy);
router.get('/', getAllPharmacies);
router.get('/:id', getPharmacyById);
router.post('/', authenticate, authorize('pharmacy_owner'), createPharmacy);
router.put('/:id', authenticate, authorize('pharmacy_owner', 'admin'), updatePharmacy);

module.exports = router;
