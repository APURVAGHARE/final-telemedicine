/**
 * REAL TRIAGE SERVICE
 * Multi-factor severity verification to prevent abuse
 */

class TriageService {
  constructor() {
    // Symptom weights based on actual medical guidelines
    this.symptomWeights = {
      // Critical symptoms (weight 8-10)
      'chest pain': 8,
      'difficulty breathing': 9,
      'unconscious': 10,
      'seizure': 9,
      'stroke symptoms': 10,
      'severe bleeding': 9,
      'head injury': 8,
      
      // High symptoms (weight 6-7)
      'severe headache': 7,
      'high fever': 6,
      'broken bone': 6,
      'deep cut': 6,
      'persistent vomiting': 6,
      'blood in vomit': 7,
      'blood in stool': 7,
      
      // Medium symptoms (weight 3-5)
      'moderate pain': 4,
      'rash': 3,
      'cough': 3,
      'sore throat': 3,
      'ear pain': 3,
      'dizziness': 4,
      
      // Low symptoms (weight 1-2)
      'mild pain': 2,
      'runny nose': 1,
      'fatigue': 1,
      'mild headache': 2
    };

    // Disease patterns for AI detection
    this.diseasePatterns = {
      'heart attack': ['chest pain', 'arm pain', 'jaw pain', 'sweating', 'shortness of breath'],
      'stroke': ['facial drooping', 'arm weakness', 'speech difficulty', 'confusion'],
      'asthma attack': ['wheezing', 'breathing difficulty', 'chest tightness', 'coughing'],
      'migraine': ['severe headache', 'nausea', 'light sensitivity', 'vomiting'],
      'appendicitis': ['abdominal pain', 'fever', 'nausea', 'loss of appetite'],
      'pneumonia': ['fever', 'cough', 'chest pain', 'fatigue'],
      'flu': ['fever', 'body aches', 'fatigue', 'cough'],
      'cold': ['runny nose', 'sneezing', 'sore throat', 'mild cough']
    };
  }

  /**
   * Calculate REAL severity score based on multiple factors
   */
  calculateSeverity(patientData) {
    const {
      symptoms = [],
      painLevel = 1,
      age = 30,
      medicalHistory = [],
      vitals = {},
      answers = []
    } = patientData;

    let baseScore = 0;
    let redFlags = [];
    let matchedDiseases = [];

    // 1. Symptom analysis (40% weight)
    symptoms.forEach(symptom => {
      const symptomLower = symptom.toLowerCase();
      let found = false;
      
      for (const [key, weight] of Object.entries(this.symptomWeights)) {
        if (symptomLower.includes(key)) {
          baseScore += weight;
          if (weight >= 8) redFlags.push(key);
          found = true;
          
          // Detect possible diseases
          for (const [disease, diseaseSymptoms] of Object.entries(this.diseasePatterns)) {
            if (diseaseSymptoms.some(ds => symptomLower.includes(ds))) {
              matchedDiseases.push(disease);
            }
          }
          break;
        }
      }
      
      if (!found) baseScore += 1; // Unrecognized symptom
    });

    // 2. Pain level analysis (20% weight)
    const painScore = painLevel * 0.8;
    if (painLevel >= 8) redFlags.push('severe pain');

    // 3. Age factor (10% weight)
    let ageFactor = 1.0;
    if (age > 65) {
      ageFactor = 1.5;
      redFlags.push('elderly patient');
    } else if (age < 5) {
      ageFactor = 1.3;
      redFlags.push('infant/child');
    }

    // 4. Medical history (15% weight)
    let historyScore = 0;
    const criticalConditions = ['heart disease', 'diabetes', 'asthma', 'epilepsy', 'cancer'];
    medicalHistory.forEach(condition => {
      if (criticalConditions.some(cc => condition.toLowerCase().includes(cc))) {
        historyScore += 3;
        redFlags.push(`history of ${condition}`);
      }
    });

    // 5. Vitals analysis (15% weight) - REAL DATA
    let vitalsScore = 0;
    if (vitals.temperature) {
      if (vitals.temperature > 103) {
        vitalsScore += 5;
        redFlags.push('high fever');
      } else if (vitals.temperature > 101) {
        vitalsScore += 3;
      }
    }
    
    if (vitals.heartRate) {
      if (vitals.heartRate > 120) {
        vitalsScore += 4;
        redFlags.push('tachycardia');
      } else if (vitals.heartRate < 50) {
        vitalsScore += 3;
        redFlags.push('bradycardia');
      }
    }
    
    if (vitals.oxygenSaturation) {
      if (vitals.oxygenSaturation < 90) {
        vitalsScore += 5;
        redFlags.push('low oxygen');
      } else if (vitals.oxygenSaturation < 95) {
        vitalsScore += 2;
      }
    }

    // 6. Verification answers analysis
    let answerScore = 0;
    answers.forEach(answer => {
      if (answer.critical) answerScore += 3;
      if (answer.consistent) answerScore += 1;
      if (answer.contradictory) answerScore -= 2;
    });

    // Calculate weighted total (0-100 scale)
    let totalScore = 
      (baseScore * 0.4) + 
      (painScore * 0.2) + 
      (historyScore * 0.15) + 
      (vitalsScore * 0.15) + 
      (answerScore * 0.1);
    
    totalScore = totalScore * ageFactor;

    // Normalize to 0-10 scale
    let severityScore = Math.min(10, Math.max(0, totalScore / 10));

    // Determine if emergency
    const isEmergency = severityScore >= 7 || redFlags.length >= 2;

    // Detect most likely disease
    const likelyDisease = this.detectDisease(symptoms, matchedDiseases);

    return {
      severityScore: parseFloat(severityScore.toFixed(1)),
      isEmergency,
      redFlags,
      likelyDisease,
      recommendedSpecialist: this.getSpecialist(likelyDisease),
      abuseProbability: this.calculateAbuseProbability(patientData, severityScore),
      vitalsStatus: this.analyzeVitals(vitals)
    };
  }

  /**
   * Detect most likely disease based on symptoms
   */
  detectDisease(symptoms, matchedDiseases) {
    if (matchedDiseases.length === 0) return 'General Consultation';
    
    // Count frequency of each disease match
    const counts = {};
    matchedDiseases.forEach(d => counts[d] = (counts[d] || 0) + 1);
    
    // Return most frequent
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
  }

  /**
   * Get required specialist based on disease
   */
  getSpecialist(disease) {
    const specialistMap = {
      'heart attack': 'Cardiology',
      'stroke': 'Neurology',
      'asthma attack': 'Pulmonology',
      'migraine': 'Neurology',
      'appendicitis': 'General Surgery',
      'pneumonia': 'Pulmonology',
      'flu': 'General Medicine',
      'cold': 'General Medicine'
    };
    
    return specialistMap[disease] || 'General Medicine';
  }

  /**
   * Calculate probability of abuse (0-1)
   */
  calculateAbuseProbability(patientData, calculatedScore) {
    const { previousMisuseScore = 0, selfReportedSeverity = 0 } = patientData;
    
    // If self-reported severity is much higher than calculated
    if (selfReportedSeverity > 0) {
      const discrepancy = selfReportedSeverity - calculatedScore;
      if (discrepancy > 3) {
        return Math.min(1, 0.3 + (discrepancy * 0.1));
      }
    }
    
    // Factor in history
    return Math.min(1, previousMisuseScore * 0.2);
  }

  /**
   * Analyze vitals and return status
   */
  analyzeVitals(vitals) {
    const status = {
      critical: [],
      warning: [],
      normal: []
    };
    
    if (vitals.temperature) {
      if (vitals.temperature > 103) status.critical.push('temperature');
      else if (vitals.temperature > 100) status.warning.push('temperature');
      else status.normal.push('temperature');
    }
    
    if (vitals.heartRate) {
      if (vitals.heartRate > 120 || vitals.heartRate < 50) status.critical.push('heart rate');
      else if (vitals.heartRate > 100 || vitals.heartRate < 60) status.warning.push('heart rate');
      else status.normal.push('heart rate');
    }
    
    if (vitals.oxygenSaturation) {
      if (vitals.oxygenSaturation < 90) status.critical.push('oxygen');
      else if (vitals.oxygenSaturation < 95) status.warning.push('oxygen');
      else status.normal.push('oxygen');
    }
    
    return status;
  }

  /**
   * Get triage questions based on symptoms
   */
  getVerificationQuestions(symptoms) {
    const questions = [];
    const symptomCategories = {
      'chest pain': ['Is the pain spreading to your arm/jaw?', 'Are you short of breath?', 'Are you sweating?'],
      'headache': ['Is this the worst headache of your life?', 'Any vision changes?', 'Neck stiffness?'],
      'breathing': ['Can you speak in full sentences?', 'Is it getting worse?', 'Any wheezing?'],
      'abdominal': ['Is the pain constant?', 'Any vomiting?', 'Fever with pain?']
    };
    
    symptoms.forEach(symptom => {
      const lower = symptom.toLowerCase();
      for (const [category, qs] of Object.entries(symptomCategories)) {
        if (lower.includes(category)) {
          qs.forEach(q => {
            questions.push({
              question: q,
              category,
              weight: 1.0
            });
          });
          break;
        }
      }
    });
    
    return questions;
  }
}

module.exports = new TriageService();