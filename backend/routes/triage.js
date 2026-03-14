const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const triageService = require('../services/triageService');
const predictionService = require('../services/predictionService');

/**
 * @route   POST /api/triage/questions
 * @desc    Get verification questions based on symptoms
 * @access  Private
 */
router.post('/questions', protect, async (req, res) => {
  try {
    const { symptoms, painLevel } = req.body;
    
    if (!symptoms || symptoms.length === 0) {
      return res.status(400).json({ message: 'Symptoms are required' });
    }

    // Get verification questions
    const questions = triageService.getVerificationQuestions(symptoms);
    
    // Get initial disease prediction
    const likelyDisease = triageService.detectDisease(symptoms, []);
    
    res.json({
      questions,
      initialAssessment: {
        likelyDisease,
        requiresVitals: painLevel >= 7 || symptoms.some(s => 
          ['chest pain', 'difficulty breathing', 'severe'].includes(s.toLowerCase())
        )
      }
    });
  } catch (error) {
    console.error('Triage questions error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   POST /api/triage/calculate
 * @desc    Calculate severity score based on all factors
 * @access  Private
 */
router.post('/calculate', protect, async (req, res) => {
  try {
    const { symptoms, painLevel, vitals, answers, medicalHistory, age } = req.body;
    
    // Get patient from database if needed
    const Patient = require('../models/Patient');
    const patient = await Patient.findOne({ where: { userId: req.user.id } });
    
    const patientData = {
      symptoms,
      painLevel,
      age: age || patient?.age || 30,
      medicalHistory: medicalHistory || patient?.medicalHistory || [],
      vitals: vitals || {},
      answers: answers || [],
      previousMisuseScore: patient?.misuseScore || 0,
      selfReportedSeverity: painLevel
    };

    // Calculate severity
    const severityResult = triageService.calculateSeverity(patientData);
    
    // Predict consultation time
    const predictedTime = predictionService.predictTime(
      severityResult.likelyDisease,
      severityResult.severityScore,
      patientData.age,
      patientData.medicalHistory
    );

    // Get specialist recommendation
    const specialist = predictionService.getSpecialist(severityResult.likelyDisease);

    res.json({
      ...severityResult,
      predictedConsultationTime: predictedTime,
      recommendedSpecialist: specialist
    });
  } catch (error) {
    console.error('Triage calculation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   GET /api/triage/symptoms
 * @desc    Get list of common symptoms
 * @access  Public
 */
router.get('/symptoms', (req, res) => {
  const commonSymptoms = [
    'Chest Pain', 'Shortness of Breath', 'Severe Headache', 
    'Abdominal Pain', 'Fever', 'Cough', 'Dizziness', 
    'Nausea/Vomiting', 'Weakness', 'Joint Pain', 'Rash',
    'Sore Throat', 'Ear Pain', 'Back Pain', 'Fatigue',
    'Loss of Appetite', 'Muscle Aches', 'Chills', 'Sweating'
  ];
  
  res.json(commonSymptoms);
});

module.exports = router;