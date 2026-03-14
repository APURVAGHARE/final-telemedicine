const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  runSimulation,
  getSimulationHistory
} = require('../controllers/simulationController');

// All simulation routes are admin-only
router.use(protect);
router.use(authorize('admin'));

router.post('/run', runSimulation);
router.get('/history', getSimulationHistory);

module.exports = router;