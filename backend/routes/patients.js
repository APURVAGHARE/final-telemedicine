const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, queueJoinValidation } = require('../middleware/validation');
const {
  joinQueue,
  getQueueStatus,
  getPatientHistory,
  cancelQueue
} = require('../controllers/patientController');

// All patient routes require authentication
router.use(protect);
router.use(authorize('patient'));

router.post('/join-queue', queueJoinValidation, validate, joinQueue);
router.get('/queue-status', getQueueStatus);
router.get('/history', getPatientHistory);
router.post('/cancel-queue', cancelQueue);

module.exports = router;