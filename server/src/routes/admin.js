const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { getStats, approvePharmacy, manageUser, getAllUsers, addMedicine, getOutdatedInventory } = require('../controllers/adminController');

router.use(authenticate, authorize('admin'));
router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.patch('/users/:id', manageUser);
router.patch('/pharmacies/:id/approve', approvePharmacy);
router.post('/medicines', addMedicine);
router.get('/outdated-inventory', getOutdatedInventory);

module.exports = router;
