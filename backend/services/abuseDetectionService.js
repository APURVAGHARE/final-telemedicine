/**
 * ABUSE DETECTION SERVICE
 * Prevents patients from gaming the system
 */

class AbuseDetectionService {
  constructor() {
    this.thresholds = {
      maxDiscrepancy: 3, // Max allowed discrepancy between reported and calculated severity
      maxEmergencyReports: 3, // Max false emergencies before penalty
      historyWeight: 0.3, // Weight of past behavior
      penaltyPerInfraction: 0.2 // Priority reduction per infraction
    };
  }

  /**
   * Check for potential abuse
   */
  checkAbuse(patient, triageResult) {
    const {
      previousMisuseScore = 0,
      falseEmergencies = 0,
      selfReportedSeverity = 0,
      calculatedSeverity = triageResult.severityScore
    } = patient;

    const abuseIndicators = [];
    let abuseScore = previousMisuseScore;

    // Check for severity exaggeration
    if (selfReportedSeverity > 0) {
      const discrepancy = selfReportedSeverity - calculatedSeverity;
      if (discrepancy > this.thresholds.maxDiscrepancy) {
        abuseIndicators.push({
          type: 'exaggeration',
          severity: 'high',
          message: `Reported severity ${selfReportedSeverity} vs calculated ${calculatedSeverity}`
        });
        abuseScore += 0.3;
      }
    }

    // Check for frequent false emergencies
    if (falseEmergencies > this.thresholds.maxEmergencyReports) {
      abuseIndicators.push({
        type: 'false_emergencies',
        severity: 'high',
        message: `Reported ${falseEmergencies} false emergencies`
      });
      abuseScore += 0.4;
    }

    // Check for symptom inconsistency
    if (triageResult.inconsistentAnswers) {
      abuseIndicators.push({
        type: 'inconsistency',
        severity: 'medium',
        message: 'Inconsistent answers detected'
      });
      abuseScore += 0.2;
    }

    // Calculate final abuse probability
    const abuseProbability = Math.min(1, abuseScore);

    return {
      abuseDetected: abuseProbability > 0.5,
      abuseScore: abuseProbability,
      indicators: abuseIndicators,
      recommendedAction: this.getRecommendedAction(abuseProbability)
    };
  }

  /**
   * Get recommended action based on abuse score
   */
  getRecommendedAction(abuseScore) {
    if (abuseScore > 0.8) {
      return {
        action: 'BLOCK',
        message: 'Patient blocked due to repeated abuse',
        priorityPenalty: 0.5
      };
    } else if (abuseScore > 0.5) {
      return {
        action: 'PENALTY',
        message: 'Priority reduced due to suspicious behavior',
        priorityPenalty: 0.3
      };
    } else if (abuseScore > 0.3) {
      return {
        action: 'WARNING',
        message: 'Please provide accurate information',
        priorityPenalty: 0.1
      };
    } else {
      return {
        action: 'NONE',
        message: 'Normal behavior',
        priorityPenalty: 0
      };
    }
  }

  /**
   * Record abuse incident
   */
  async recordIncident(patientId, reportedSeverity, actualSeverity) {
    const discrepancy = Math.abs(reportedSeverity - actualSeverity);
    
    // Store in database for future reference
    // This would update the patient's abuse score
    
    return {
      incidentId: Date.now(),
      patientId,
      discrepancy,
      timestamp: new Date()
    };
  }
}

module.exports = new AbuseDetectionService();