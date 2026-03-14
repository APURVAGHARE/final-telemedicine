// Doctor Controller 
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Queue = require('../models/Queue');
const Consultation = require('../models/Consultation');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const notificationService = require('../services/notificationService');

/**
 * @desc    Get all doctors
 * @route   GET /api/doctors
 * @access  Private
 */
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.findAll({
      include: [{
        model: User,
        attributes: ['name', 'email']
      }],
      order: [['specialization', 'ASC']]
    });

    res.json(doctors);
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get available doctors
 * @route   GET /api/doctors/available
 * @access  Private
 */
const getAvailableDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.findAll({
      where: { isAvailable: true },
      include: [{
        model: User,
        attributes: ['name', 'email']
      }],
      order: [['specialization', 'ASC']]
    });

    res.json(doctors);
  } catch (error) {
    console.error('Get available doctors error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get doctor by ID
 * @route   GET /api/doctors/:id
 * @access  Private
 */
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findByPk(req.params.id, {
      include: [{
        model: User,
        attributes: ['name', 'email']
      }]
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json(doctor);
  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Update doctor availability
 * @route   PUT /api/doctors/:id/availability
 * @access  Private (Doctor)
 */
const updateAvailability = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { isAvailable } = req.body;
    
    const doctor = await Doctor.findOne({
      where: { userId: req.user.id }
    });

    if (!doctor) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Doctor not found' });
    }

    await doctor.update({
      isAvailable
    }, { transaction });

    // If doctor goes offline, reassign their patients
    if (!isAvailable) {
      const waitingPatients = await Queue.findAll({
        where: {
          doctorId: doctor.id,
          status: ['waiting', 'assigned']
        }
      });

      if (waitingPatients.length > 0) {
        // Find available doctors with same specialization
        const availableDoctors = await Doctor.findAll({
          where: {
            specialization: doctor.specialization,
            isAvailable: true,
            id: { [Op.ne]: doctor.id }
          }
        });

        if (availableDoctors.length > 0) {
          // Reassign patients round-robin
          for (let i = 0; i < waitingPatients.length; i++) {
            const reassignDoctor = availableDoctors[i % availableDoctors.length];
            await waitingPatients[i].update({
              doctorId: reassignDoctor.id
            }, { transaction });

            // Notify patient
            req.app.get('io').emit('doctor-reassigned', {
              patientId: waitingPatients[i].patientId,
              doctorName: reassignDoctor.User?.name
            });
          }
        } else {
          // No doctors available, notify admin
          req.app.get('io').emit('alert-no-doctors', {
            specialization: doctor.specialization,
            patientCount: waitingPatients.length
          });
        }
      }
    }

    await transaction.commit();

    // Broadcast status change
    req.app.get('io').emit('doctor-status-changed', {
      doctorId: doctor.id,
      doctorName: req.user.name,
      status: isAvailable ? 'active' : 'inactive'
    });

    res.json({ 
      message: `Doctor is now ${isAvailable ? 'active' : 'inactive'}`,
      isAvailable 
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Update availability error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get doctor's current queue
 * @route   GET /api/doctors/queue
 * @access  Private (Doctor)
 */
const getDoctorQueue = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({
      where: { userId: req.user.id }
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const queue = await Queue.findAll({
      where: {
        doctorId: doctor.id,
        status: ['waiting', 'assigned', 'in-progress']
      },
      order: [
        ['status', 'ASC'],
        ['priorityScore', 'DESC'],
        ['joinedAt', 'ASC']
      ],
      include: ['patientId']
    });

    // Calculate estimated wait times
    let cumulativeTime = 0;
    const queueWithEstimates = queue.map((entry, index) => {
      if (entry.status === 'in-progress') {
        return {
          ...entry.toJSON(),
          estimatedStart: 'Now',
          waitTime: 0
        };
      }
      
      const estimatedStart = cumulativeTime;
      cumulativeTime += entry.predictedConsultationTime;

      return {
        ...entry.toJSON(),
        estimatedStart: `${estimatedStart} min`,
        waitTime: Math.round((Date.now() - new Date(entry.joinedAt)) / 60000)
      };
    });

    res.json(queueWithEstimates);
  } catch (error) {
    console.error('Get doctor queue error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Start consultation
 * @route   POST /api/doctors/start-consultation/:queueId
 * @access  Private (Doctor)
 */
const startConsultation = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { queueId } = req.params;
    
    const doctor = await Doctor.findOne({
      where: { userId: req.user.id }
    });

    const queueEntry = await Queue.findByPk(queueId, {
      include: ['patientId']
    });

    if (!queueEntry || queueEntry.doctorId !== doctor.id) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Queue entry not found' });
    }

    if (queueEntry.status !== 'assigned' && queueEntry.status !== 'waiting') {
      await transaction.rollback();
      return res.status(400).json({ message: 'Consultation already started or completed' });
    }

    // Start consultation
    await queueEntry.update({
      status: 'in-progress',
      startedAt: new Date()
    }, { transaction });

    await doctor.update({
      currentPatientId: queueEntry.id,
      consultationStartTime: new Date()
    }, { transaction });

    // Create consultation record
    const consultation = await Consultation.create({
      patientId: queueEntry.patientId,
      doctorId: doctor.id,
      queueId: queueEntry.id,
      symptoms: queueEntry.symptoms,
      startedAt: new Date()
    }, { transaction });

    await transaction.commit();

    // Notify patient
    req.app.get('io').emit('consultation-started', {
      patientId: queueEntry.patientId,
      doctorName: req.user.name,
      roomId: `consultation-${queueEntry.id}`
    });

    res.json({
      message: 'Consultation started',
      consultationId: consultation.id,
      queueEntry
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Start consultation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Complete consultation
 * @route   POST /api/doctors/complete-consultation/:queueId
 * @access  Private (Doctor)
 */
const completeConsultation = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { queueId } = req.params;
    const { diagnosis, prescription, notes, verifiedSeverity } = req.body;
    
    const doctor = await Doctor.findOne({
      where: { userId: req.user.id }
    });

    const queueEntry = await Queue.findByPk(queueId, {
      include: ['patientId']
    });

    if (!queueEntry || queueEntry.doctorId !== doctor.id) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Queue entry not found' });
    }

    if (queueEntry.status !== 'in-progress') {
      await transaction.rollback();
      return res.status(400).json({ message: 'Consultation not in progress' });
    }

    const actualDuration = Math.round((Date.now() - new Date(queueEntry.startedAt)) / 60000);
    const actualWaitTime = Math.round((new Date(queueEntry.startedAt) - new Date(queueEntry.joinedAt)) / 60000);

    // Complete queue entry
    await queueEntry.update({
      status: 'completed',
      completedAt: new Date(),
      actualConsultationTime: actualDuration,
      actualWaitTime
    }, { transaction });

    // Update consultation record
    await Consultation.update({
      diagnosis,
      prescription,
      notes,
      verifiedSeverity,
      endedAt: new Date(),
      duration: actualDuration,
      wasEmergency: verifiedSeverity >= 7
    }, {
      where: { queueId: queueEntry.id }
    }, { transaction });

    // Update doctor stats
    const newAvgTime = (doctor.averageConsultationTime * doctor.patientsServed + actualDuration) / (doctor.patientsServed + 1);
    
    await doctor.update({
      currentPatientId: null,
      consultationStartTime: null,
      patientsServed: doctor.patientsServed + 1,
      averageConsultationTime: newAvgTime
    }, { transaction });

    // Check for abuse (if patient claimed emergency but wasn't)
    if (queueEntry.severityScore >= 7 && verifiedSeverity < 5) {
      const Patient = require('../models/Patient');
      await Patient.increment('misuseScore', {
        by: 1,
        where: { id: queueEntry.patientId }
      }, { transaction });
    }

    await transaction.commit();

    // Notify patient
    req.app.get('io').emit('consultation-completed', {
      patientId: queueEntry.patientId,
      summary: { diagnosis, prescription }
    });

    // Trigger next patient notification
    const nextPatient = await Queue.findOne({
      where: {
        doctorId: doctor.id,
        status: 'assigned'
      },
      order: [['priorityScore', 'DESC']]
    });

    if (nextPatient) {
      req.app.get('io').emit('next-patient-ready', {
        patientId: nextPatient.patientId,
        doctorName: req.user.name
      });
    }

    res.json({
      message: 'Consultation completed',
      actualDuration,
      actualWaitTime
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Complete consultation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get doctor stats
 * @route   GET /api/doctors/stats
 * @access  Private (Doctor)
 */
const getDoctorStats = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({
      where: { userId: req.user.id }
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayPatients = await Consultation.count({
      where: {
        doctorId: doctor.id,
        startedAt: { [Op.gte]: today }
      }
    });

    const avgWaitTime = await Queue.findOne({
      where: {
        doctorId: doctor.id,
        status: 'completed'
      },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('actualWaitTime')), 'avgWaitTime']
      ]
    });

    res.json({
      patientsServed: doctor.patientsServed,
      todayPatients,
      averageConsultationTime: doctor.averageConsultationTime,
      averageWaitTime: Math.round(avgWaitTime?.dataValues?.avgWaitTime || 0)
    });
  } catch (error) {
    console.error('Get doctor stats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllDoctors,
  getAvailableDoctors,
  getDoctorById,
  updateAvailability,
  getDoctorQueue,
  startConsultation,
  completeConsultation,
  getDoctorStats
};