const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAllDoctors,
  getAvailableDoctors,
  getDoctorById,
  updateAvailability,
  getDoctorQueue,
  startConsultation,
  completeConsultation,
  getDoctorStats
} = require('../controllers/doctorController');

// Public doctor routes (authenticated users can view)
router.get('/', protect, getAllDoctors);
router.get('/available', protect, getAvailableDoctors);
router.get('/:id', protect, getDoctorById);

// NEW: Get doctors by specialization
router.get('/by-specialization/:specialization', protect, async (req, res) => {
  try {
    const { specialization } = req.params;
    const Doctor = require('../models/Doctor');
    const User = require('../models/User');
    
    const doctors = await Doctor.findAll({
      where: { 
        specialization,
        isAvailable: true 
      },
      include: [{
        model: User,
        attributes: ['name', 'email']
      }]
    });
    
    res.json(doctors);
  } catch (error) {
    console.error('Get doctors by specialization error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Doctor-specific routes
router.put('/availability', protect, authorize('doctor'), updateAvailability);
router.get('/queue/my-queue', protect, authorize('doctor'), getDoctorQueue);
router.post('/start-consultation/:queueId', protect, authorize('doctor'), startConsultation);
router.post('/complete-consultation/:queueId', protect, authorize('doctor'), completeConsultation);
router.get('/stats/my-stats', protect, authorize('doctor'), getDoctorStats);

module.exports = router;