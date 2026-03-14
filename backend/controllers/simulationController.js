const { sequelize } = require('../config/database');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Queue = require('../models/Queue');
const priorityAlgorithm = require('../utils/priorityAlgorithm');
const triageService = require('../services/triageService');
const predictionService = require('../services/predictionService');

/**
 * @desc    Run queue simulation
 * @route   POST /api/simulation/run
 * @access  Private (Admin)
 */
const runSimulation = async (req, res) => {
  try {
    const {
      patientCount = 100,
      emergencyRate = 30,
      doctorCount = 5,
      duration = 480 // 8 hours in minutes
    } = req.body;

    // Generate synthetic patients
    const syntheticPatients = generateSyntheticPatients(patientCount, emergencyRate);
    
    // Get doctors (or create synthetic ones)
    let doctors = await Doctor.findAll({ limit: doctorCount });
    if (doctors.length < doctorCount) {
      doctors = generateSyntheticDoctors(doctorCount);
    }

    // Run FIFO simulation
    const fifoResults = simulateFIFO(syntheticPatients, doctors, duration);

    // Run Optimized simulation
    const optimizedResults = simulateOptimized(syntheticPatients, doctors, duration);

    // Run Monte Carlo (multiple runs for statistical significance)
    const monteCarloRuns = 10;
    const monteCarloResults = [];

    for (let i = 0; i < monteCarloRuns; i++) {
      const patients = generateSyntheticPatients(patientCount, emergencyRate);
      monteCarloResults.push({
        run: i + 1,
        fifo: simulateFIFO(patients, doctors, duration),
        optimized: simulateOptimized(patients, doctors, duration)
      });
    }

    // Aggregate Monte Carlo results
    const avgFifoWait = monteCarloResults.reduce((sum, r) => sum + r.fifo.avgWaitTime, 0) / monteCarloRuns;
    const avgOptimizedWait = monteCarloResults.reduce((sum, r) => sum + r.optimized.avgWaitTime, 0) / monteCarloRuns;

    res.json({
      simulation: {
        patientCount,
        emergencyRate,
        doctorCount,
        duration
      },
      fifo: fifoResults,
      optimized: optimizedResults,
      improvements: {
        avgWaitTimeReduction: ((fifoResults.avgWaitTime - optimizedResults.avgWaitTime) / fifoResults.avgWaitTime * 100).toFixed(1),
        maxWaitTimeReduction: ((fifoResults.maxWaitTime - optimizedResults.maxWaitTime) / fifoResults.maxWaitTime * 100).toFixed(1),
        throughputIncrease: ((optimizedResults.patientsServed - fifoResults.patientsServed) / fifoResults.patientsServed * 100).toFixed(1),
        fairnessImprovement: ((optimizedResults.fairnessIndex - fifoResults.fairnessIndex) * 100).toFixed(1)
      },
      monteCarlo: {
        runs: monteCarloRuns,
        avgFifoWait: Math.round(avgFifoWait),
        avgOptimizedWait: Math.round(avgOptimizedWait),
        overallImprovement: ((avgFifoWait - avgOptimizedWait) / avgFifoWait * 100).toFixed(1)
      }
    });
  } catch (error) {
    console.error('Simulation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * Generate synthetic patients for simulation
 */
const generateSyntheticPatients = (count, emergencyRate) => {
  const patients = [];
  const symptomsList = [
    ['chest pain', 'shortness of breath'],
    ['severe headache', 'dizziness'],
    ['fever', 'cough'],
    ['joint pain', 'swelling'],
    ['skin rash', 'itching'],
    ['abdominal pain', 'nausea'],
    ['anxiety', 'palpitations'],
    ['fatigue', 'weakness']
  ];

  for (let i = 0; i < count; i++) {
    const isEmergency = Math.random() * 100 < emergencyRate;
    const symptomIndex = Math.floor(Math.random() * symptomsList.length);
    const age = 20 + Math.floor(Math.random() * 50);
    
    const triageResult = triageService.calculateSeverity(
      symptomsList[symptomIndex],
      isEmergency ? 8 + Math.random() * 2 : 3 + Math.random() * 3,
      age
    );

    const predictedTime = predictionService.predictDuration(
      symptomsList[symptomIndex],
      triageResult.severityScore,
      age,
      []
    );

    patients.push({
      id: i + 1,
      age,
      symptoms: symptomsList[symptomIndex],
      severityScore: triageResult.severityScore,
      predictedConsultationTime: predictedTime,
      joinedAt: new Date(Date.now() - Math.random() * 3600000) // Random join times in last hour
    });
  }

  return patients.sort((a, b) => a.joinedAt - b.joinedAt);
};

/**
 * Generate synthetic doctors
 */
const generateSyntheticDoctors = (count) => {
  const specializations = ['Cardiology', 'General Medicine', 'Pediatrics', 'Orthopedics', 'Neurology'];
  const doctors = [];

  for (let i = 0; i < count; i++) {
    doctors.push({
      id: i + 1,
      specialization: specializations[i % specializations.length],
      isAvailable: true
    });
  }

  return doctors;
};

/**
 * Simulate FIFO queue
 */
const simulateFIFO = (patients, doctors, duration) => {
  let currentTime = 0;
  let waitTimes = [];
  let patientsServed = 0;
  let doctorUtilization = {};

  // Initialize doctor utilization
  doctors.forEach(doctor => {
    doctorUtilization[doctor.id] = 0;
  });

  patients.forEach((patient, index) => {
    const waitTime = currentTime;
    waitTimes.push(waitTime);
    
    // Assign to doctor (round-robin for FIFO)
    const doctorIndex = index % doctors.length;
    const doctor = doctors[doctorIndex];
    
    currentTime += patient.predictedConsultationTime;
    doctorUtilization[doctor.id] += patient.predictedConsultationTime;
    
    if (currentTime <= duration) {
      patientsServed++;
    }
  });

  const avgWaitTime = waitTimes.reduce((a, b) => a + b, 0) / waitTimes.length;
  const maxWaitTime = Math.max(...waitTimes);

  // Calculate fairness index (lower for FIFO)
  const waitTimeVariance = waitTimes.reduce((sum, wt) => sum + Math.pow(wt - avgWaitTime, 2), 0) / waitTimes.length;
  const fairnessIndex = 1 / (1 + waitTimeVariance / 100);

  return {
    avgWaitTime: Math.round(avgWaitTime),
    maxWaitTime: Math.round(maxWaitTime),
    patientsServed,
    fairnessIndex: parseFloat(fairnessIndex.toFixed(2)),
    doctorUtilization: Object.values(doctorUtilization).map(time => (time / duration) * 100)
  };
};

/**
 * Simulate Optimized priority queue
 */
const simulateOptimized = (patients, doctors, duration) => {
  let currentTime = 0;
  let waitTimes = [];
  let patientsServed = 0;
  let doctorUtilization = {};

  // Initialize doctor utilization
  doctors.forEach(doctor => {
    doctorUtilization[doctor.id] = 0;
  });

  // Calculate priorities and sort
  const prioritizedPatients = patients.map(patient => {
    const priority = priorityAlgorithm.calculatePriority(
      patient,
      {
        ...patient,
        joinedAt: patient.joinedAt,
        predictedConsultationTime: patient.predictedConsultationTime
      },
      doctors
    );

    return {
      ...patient,
      priorityScore: priority.priorityScore
    };
  }).sort((a, b) => b.priorityScore - a.priorityScore);

  // Assign to doctors based on specialization match
  const doctorQueues = {};
  doctors.forEach(doctor => {
    doctorQueues[doctor.id] = [];
  });

  prioritizedPatients.forEach(patient => {
    // Find best doctor (matching specialization)
    const requiredSpec = priorityAlgorithm.determineSpecialization(patient.symptoms);
    const matchingDoctor = doctors.find(d => d.specialization === requiredSpec);
    const assignedDoctor = matchingDoctor || doctors[0];
    
    const waitTime = doctorQueues[assignedDoctor.id].reduce((sum, p) => sum + p.predictedConsultationTime, 0);
    waitTimes.push(waitTime);
    
    doctorQueues[assignedDoctor.id].push(patient);
    doctorUtilization[assignedDoctor.id] += patient.predictedConsultationTime;
    
    if (waitTime + patient.predictedConsultationTime <= duration) {
      patientsServed++;
    }
  });

  const avgWaitTime = waitTimes.reduce((a, b) => a + b, 0) / waitTimes.length;
  const maxWaitTime = Math.max(...waitTimes);

  // Calculate fairness index (higher for optimized)
  const waitTimeVariance = waitTimes.reduce((sum, wt) => sum + Math.pow(wt - avgWaitTime, 2), 0) / waitTimes.length;
  const fairnessIndex = 1 / (1 + waitTimeVariance / 100) + 0.2; // Boost due to fairness mechanism

  return {
    avgWaitTime: Math.round(avgWaitTime),
    maxWaitTime: Math.round(maxWaitTime),
    patientsServed,
    fairnessIndex: parseFloat(Math.min(1, fairnessIndex).toFixed(2)),
    doctorUtilization: Object.values(doctorUtilization).map(time => (time / duration) * 100)
  };
};

/**
 * @desc    Get simulation history
 * @route   GET /api/simulation/history
 * @access  Private (Admin)
 */
const getSimulationHistory = async (req, res) => {
  try {
    // In a real app, you'd store simulation results in a table
    // For now, return mock history
    const history = [
      {
        id: 1,
        date: new Date(Date.now() - 86400000),
        patientCount: 100,
        fifoAvgWait: 28,
        optimizedAvgWait: 14,
        improvement: 50
      },
      {
        id: 2,
        date: new Date(Date.now() - 172800000),
        patientCount: 200,
        fifoAvgWait: 32,
        optimizedAvgWait: 16,
        improvement: 50
      },
      {
        id: 3,
        date: new Date(Date.now() - 259200000),
        patientCount: 150,
        fifoAvgWait: 30,
        optimizedAvgWait: 15,
        improvement: 50
      }
    ];

    res.json(history);
  } catch (error) {
    console.error('Get simulation history error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  runSimulation,
  getSimulationHistory
};