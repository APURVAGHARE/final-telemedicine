// Queue Controller 
const Queue = require('../models/Queue');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const priorityAlgorithm = require('../utils/priorityAlgorithm');
const fairnessService = require('../services/fairnessService');

/**
 * @desc    Get current queue (priority order)
 * @route   GET /api/queue
 * @access  Private
 */
const getCurrentQueue = async (req, res) => {
  try {
    const queue = await Queue.findAll({
      where: {
        status: ['waiting', 'assigned', 'in-progress']
      },
      order: [
        ['status', 'ASC'],
        ['priorityScore', 'DESC'],
        ['joinedAt', 'ASC']
      ],
      include: [
        {
          model: Patient,
          include: ['userId']
        },
        {
          model: Doctor,
          include: ['userId']
        }
      ]
    });

    // Calculate positions and estimated wait times
    let cumulativeTime = 0;
    const queueWithDetails = queue.map((entry, index) => {
      const waitTime = Math.round((Date.now() - new Date(entry.joinedAt)) / 60000);
      
      let estimatedWaitTime = 0;
      if (entry.status === 'waiting') {
        estimatedWaitTime = cumulativeTime;
        cumulativeTime += entry.predictedConsultationTime;
      }

      return {
        ...entry.toJSON(),
        position: index + 1,
        waitTime,
        estimatedWaitTime
      };
    });

    res.json(queueWithDetails);
  } catch (error) {
    console.error('Get queue error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get queue statistics
 * @route   GET /api/queue/stats
 * @access  Private
 */
const getQueueStats = async (req, res) => {
  try {
    const waiting = await Queue.count({ where: { status: 'waiting' } });
    const assigned = await Queue.count({ where: { status: 'assigned' } });
    const inProgress = await Queue.count({ where: { status: 'in-progress' } });
    const completed = await Queue.count({ where: { status: 'completed' } });

    // Average wait time
    const avgWaitResult = await Queue.findOne({
      where: { status: 'completed' },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('actualWaitTime')), 'avgWaitTime']
      ]
    });

    // Priority distribution
    const queue = await Queue.findAll({
      where: { status: ['waiting', 'assigned'] },
      attributes: ['priorityScore']
    });

    const priorityDistribution = {
      critical: queue.filter(q => q.priorityScore >= 8).length,
      urgent: queue.filter(q => q.priorityScore >= 6 && q.priorityScore < 8).length,
      priority: queue.filter(q => q.priorityScore >= 4 && q.priorityScore < 6).length,
      standard: queue.filter(q => q.priorityScore < 4).length
    };

    // Fairness index
    const fairnessIndex = fairnessService.calculateFairnessIndex(queue);

    res.json({
      counts: {
        waiting,
        assigned,
        inProgress,
        completed,
        total: waiting + assigned + inProgress
      },
      avgWaitTime: Math.round(avgWaitResult?.dataValues?.avgWaitTime || 0),
      priorityDistribution,
      fairnessIndex
    });
  } catch (error) {
    console.error('Get queue stats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Reorder queue (apply fairness/aging)
 * @route   POST /api/queue/reorder
 * @access  Private (Admin/System)
 */
const reorderQueue = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    // Get all waiting patients
    const queueEntries = await Queue.findAll({
      where: { status: 'waiting' },
      include: [Patient]
    });

    // Apply fairness mechanism
    const updatedEntries = fairnessService.applyFairness(queueEntries);

    // Recalculate priorities with aging
    const recalculated = await Promise.all(updatedEntries.map(async (entry) => {
      const priority = priorityAlgorithm.calculatePriority(
        entry.Patient,
        entry
      );

      await entry.update({
        priorityScore: priority.priorityScore,
        waitingTimePriority: priority.components.waitingTime
      }, { transaction });

      return entry;
    }));

    // Get available doctors for matching
    const availableDoctors = await Doctor.findAll({
      where: { isAvailable: true }
    });

    // Assign doctors based on specialization
    for (const entry of recalculated) {
      const requiredSpec = priorityAlgorithm.determineSpecialization(entry.symptoms);
      const matchingDoctor = availableDoctors.find(d => d.specialization === requiredSpec);
      
      if (matchingDoctor && entry.status === 'waiting') {
        await entry.update({
          doctorId: matchingDoctor.id,
          status: 'assigned'
        }, { transaction });
      }
    }

    await transaction.commit();

    // Broadcast update
    req.app.get('io').emit('queue-reordered', {
      message: 'Queue has been rebalanced'
    });

    res.json({ 
      message: 'Queue reordered successfully',
      reorderedCount: recalculated.length
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Reorder queue error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Check for starvation
 * @route   GET /api/queue/check-starvation
 * @access  Private (Admin)
 */
const checkStarvation = async (req, res) => {
  try {
    const queueEntries = await Queue.findAll({
      where: { status: ['waiting', 'assigned'] },
      include: [Patient]
    });

    const starvingPatients = fairnessService.checkStarvationRisk(queueEntries);

    if (starvingPatients.length > 0) {
      // Alert admin
      req.app.get('io').emit('starvation-alert', {
        count: starvingPatients.length,
        patients: starvingPatients.map(p => ({
          patientId: p.patientId,
          waitMinutes: p.waitMinutes,
          currentPriority: p.priorityScore
        }))
      });
    }

    res.json({
      starvingCount: starvingPatients.length,
      starvingPatients
    });
  } catch (error) {
    console.error('Check starvation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get estimated wait time for patient
 * @route   GET /api/queue/wait-time/:patientId
 * @access  Private
 */
const getWaitTime = async (req, res) => {
  try {
    const { patientId } = req.params;

    const queueEntry = await Queue.findOne({
      where: {
        patientId,
        status: ['waiting', 'assigned']
      }
    });

    if (!queueEntry) {
      return res.json({ estimatedWaitTime: 0, position: 0 });
    }

    // Count patients with higher priority
    const position = await Queue.count({
      where: {
        status: ['waiting', 'assigned'],
        priorityScore: { [Op.gt]: queueEntry.priorityScore }
      }
    });

    // Calculate cumulative wait time
    const higherPriority = await Queue.findAll({
      where: {
        status: ['waiting', 'assigned'],
        priorityScore: { [Op.gt]: queueEntry.priorityScore }
      },
      order: [['priorityScore', 'DESC']]
    });

    let cumulativeTime = 0;
    higherPriority.forEach(p => {
      cumulativeTime += p.predictedConsultationTime;
    });

    res.json({
      position: position + 1,
      estimatedWaitTime: cumulativeTime,
      priorityScore: queueEntry.priorityScore,
      status: queueEntry.status
    });
  } catch (error) {
    console.error('Get wait time error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getCurrentQueue,
  getQueueStats,
  reorderQueue,
  checkStarvation,
  getWaitTime
};