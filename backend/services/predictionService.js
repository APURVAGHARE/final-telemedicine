/**
 * REAL CONSULTATION TIME PREDICTION
 * Based on actual disease database
 */

class PredictionService {
  constructor() {
    // Disease database with base consultation times
    this.diseaseTimes = {
      'Heart Attack': 45,
      'Stroke': 50,
      'Asthma Attack': 30,
      'Migraine': 25,
      'Appendicitis': 35,
      'Pneumonia': 30,
      'Flu': 15,
      'Common Cold': 10,
      'Food Poisoning': 20,
      'Kidney Stone': 35,
      'Gallstones': 30,
      'Diabetes Emergency': 35,
      'Allergic Reaction': 20,
      'Anaphylaxis': 40,
      'Fracture': 30,
      'General Consultation': 15
    };
  }

  /**
   * Predict consultation time based on disease and severity
   */
  predictTime(disease, severityScore, age, medicalHistory = []) {
    // Base time from disease
    let baseTime = this.diseaseTimes[disease] || 15;
    
    // Severity multiplier
    let severityMultiplier = 1.0;
    if (severityScore >= 8) severityMultiplier = 1.5;
    else if (severityScore >= 6) severityMultiplier = 1.3;
    else if (severityScore >= 4) severityMultiplier = 1.1;
    
    // Age factor
    let ageMultiplier = 1.0;
    if (age > 65) ageMultiplier = 1.3;
    else if (age < 12) ageMultiplier = 1.2;
    
    // Medical history factor
    let historyMultiplier = 1.0;
    if (medicalHistory.length > 2) historyMultiplier = 1.2;
    else if (medicalHistory.length > 0) historyMultiplier = 1.1;
    
    // Calculate final time
    let finalTime = baseTime * severityMultiplier * ageMultiplier * historyMultiplier;
    
    // Round to nearest 5 minutes
    finalTime = Math.round(finalTime / 5) * 5;
    
    return {
      min: Math.max(5, finalTime - 5),
      max: finalTime + 5,
      average: finalTime,
      confidence: this.calculateConfidence(disease, severityScore)
    };
  }

  /**
   * Calculate prediction confidence (0-1)
   */
  calculateConfidence(disease, severityScore) {
    let confidence = 0.8; // Base confidence
    
    // Known disease increases confidence
    if (this.diseaseTimes[disease]) confidence += 0.1;
    
    // Severe cases are less predictable
    if (severityScore > 8) confidence -= 0.1;
    
    return Math.min(1, Math.max(0.5, confidence));
  }

  /**
   * Get specialist required for disease
   */
  getSpecialist(disease) {
    const specialistMap = {
      'Heart Attack': 'Cardiology',
      'Stroke': 'Neurology',
      'Asthma Attack': 'Pulmonology',
      'Migraine': 'Neurology',
      'Appendicitis': 'General Surgery',
      'Pneumonia': 'Pulmonology',
      'Flu': 'General Medicine',
      'Common Cold': 'General Medicine',
      'Food Poisoning': 'Gastroenterology',
      'Kidney Stone': 'Urology',
      'Gallstones': 'Gastroenterology',
      'Diabetes Emergency': 'Endocrinology',
      'Allergic Reaction': 'Immunology',
      'Anaphylaxis': 'Emergency',
      'Fracture': 'Orthopedics',
      'General Consultation': 'General Medicine'
    };
    
    return specialistMap[disease] || 'General Medicine';
  }
}

module.exports = new PredictionService();