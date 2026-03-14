// Patient Controller 
const Patient = require('../models/Patient');
const User = require('../models/User');
const Queue = require('../models/Queue');
const Consultation = require('../models/Consultation');
const { sequelize } = require('../config/database');
const triageService = require('../services/triageService');
const predictionService = require('../services/predictionService');
const priorityService = require('../services/priorityService');

/**
 * @desc    Add patient to queue
 * @route   POST /api/patients/join-queue
 * @access  Private (Patient)
 */
const joinQueue = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { symptoms, painLevel } = req.body;
    
    // Get patient profile
    const patient = await Patient.findOne({ 
      where: { userId: req.user.id } 
    });

    if (!patient) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Patient profile not found' });
    }

    // Check if already in queue
    const existingQueue = await Queue.findOne({
      where: {
        patientId: patient.id,
        status: ['waiting', 'assigned', 'in-progress']
      }
    });

    if (existingQueue) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Patient already in queue' });
    }

    // Calculate severity score using triage AI
    const severityResult = triageService.calculateSeverity(
      symptoms, 
      painLevel, 
      patient.age
    );

    // Predict consultation duration
    const predictedTime = predictionService.predictDuration(
      symptoms,
      severityResult.severityScore,
      patient.age,
      patient.medicalHistory
    );

    // Check for potential misuse
    if (severityResult.isEmergency && patient.misuseScore > 3) {
      severityResult.severityScore *= 0.8; // Reduce priority for repeat offenders
    }

    // Create queue entry
    const queueEntry = await Queue.create({
      patientId: patient.id,
      symptoms,
      painLevel,
      severityScore: severityResult.severityScore,
      predictedConsultationTime: predictedTime,
      status: 'waiting',
      joinedAt: new Date()
    }, { transaction });

    // Calculate initial priority
    const priority = priorityService.calculatePriority(
      patient,
      queueEntry.toJSON()
    );

    // Update queue entry with priority
    await queueEntry.update({
      basePriority: priority.priorityScore,
      priorityScore: priority.priorityScore
    }, { transaction });

    await transaction.commit();

    // Get queue position
    const queuePosition = await Queue.count({
      where: {
        status: 'waiting',
        priorityScore: { [sequelize.Op.gt]: priority.priorityScore }
      }
    });

    // Emit socket event
    req.app.get('io').emit('queue-updated', {
      message: 'New patient added to queue'
    });

    res.status(201).json({
      queueId: queueEntry.id,
      severityScore: severityResult.severityScore,
      priorityScore: priority.priorityScore,
      estimatedWaitTime: priority.estimatedWaitTime,
      position: queuePosition + 1,
      recommendation: severityResult.recommendation,
      redFlags: severityResult.redFlags
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Join queue error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get patient queue status
 * @route   GET /api/patients/queue-status
 * @access  Private (Patient)
 */
const getQueueStatus = async (req, res) => {
  try {
    const patient = await Patient.findOne({ 
      where: { userId: req.user.id } 
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const queueEntry = await Queue.findOne({
      where: {
        patientId: patient.id,
        status: ['waiting', 'assigned', 'in-progress']
      },
      include: ['doctorId']
    });

    if (!queueEntry) {
      return res.json({ status: 'not-in-queue' });
    }

    // Calculate current position
    const position = await Queue.count({
      where: {
        status: 'waiting',
        priorityScore: { [sequelize.Op.gt]: queueEntry.priorityScore }
      }
    });

    // Calculate estimated wait time
    const estimatedWaitTime = priorityService.estimateWaitTime(
      queueEntry.priorityScore,
      position
    );

    res.json({
      queueId: queueEntry.id,
      position: position + 1,
      priorityScore: queueEntry.priorityScore,
      severityScore: queueEntry.severityScore,
      estimatedWaitTime,
      status: queueEntry.status,
      doctorId: queueEntry.doctorId,
      joinedAt: queueEntry.joinedAt
    });
  } catch (error) {
    console.error('Get queue status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get patient history
 * @route   GET /api/patients/history
 * @access  Private (Patient)
 */
const getPatientHistory = async (req, res) => {
  try {
    const patient = await Patient.findOne({ 
      where: { userId: req.user.id } 
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const consultations = await Consultation.findAll({
      where: { patientId: patient.id },
      order: [['createdAt', 'DESC']],
      include: ['doctorId']
    });

    res.json(consultations);
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Cancel queue position
 * @route   POST /api/patients/cancel-queue
 * @access  Private (Patient)
 */
const cancelQueue = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const patient = await Patient.findOne({ 
      where: { userId: req.user.id } 
    });

    const queueEntry = await Queue.findOne({
      where: {
        patientId: patient.id,
        status: ['waiting', 'assigned']
      }
    });

    if (!queueEntry) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Not in queue' });
    }

    await queueEntry.update({
      status: 'cancelled',
      completedAt: new Date()
    }, { transaction });

    await transaction.commit();

    req.app.get('io').emit('queue-updated', {
      message: 'Patient removed from queue'
    });

    res.json({ message: 'Queue position cancelled' });
  } catch (error) {
    await transaction.rollback();
    console.error('Cancel queue error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  joinQueue,
  getQueueStatus,
  getPatientHistory,
  cancelQueue
};