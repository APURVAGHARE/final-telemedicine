const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getCurrentQueue,
  getQueueStats,
  reorderQueue,
  checkStarvation,
  getWaitTime
} = require('../controllers/queueController');

// Queue views (authenticated users)
router.get('/', protect, getCurrentQueue);
router.get('/stats', protect, getQueueStats);
router.get('/wait-time/:patientId', protect, getWaitTime);

// Admin-only operations
router.post('/reorder', protect, authorize('admin'), reorderQueue);
router.get('/check-starvation', protect, authorize('admin'), checkStarvation);

module.exports = router;