const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const multer = require('multer');
const {
  getInventory,
  upsertInventory,
  updateInventory,
  deleteInventory,
  setAvailability,
  markOutOfStock,
  bulkUploadCSV,
  getDashboardStats
} = require('../controllers/inventoryController');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.use(authenticate, authorize('pharmacy_owner'));
router.get('/dashboard', getDashboardStats);
router.get('/', getInventory);
router.post('/', upsertInventory);
router.post('/bulk-upload', upload.single('file'), bulkUploadCSV);
router.put('/:medicineId', updateInventory);
router.patch('/:medicineId/availability', setAvailability);
router.patch('/:medicineId/out-of-stock', markOutOfStock);
router.delete('/:medicineId', deleteInventory);

module.exports = router;
