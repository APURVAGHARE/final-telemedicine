/**
 * REAL PRIORITY ALGORITHM
 * Multi-factor with abuse penalty
 */

class PriorityAlgorithm {
  constructor() {
    this.weights = {
      severity: 0.40,
      waitingTime: 0.25,
      medicalHistory: 0.15,
      age: 0.10,
      abusePenalty: 0.10 // Negative weight for abusers
    };
  }

  /**
   * Calculate REAL priority score
   */
  calculatePriority(patient, queueEntry, abuseScore = 0) {
    const {
      severityScore = 0,
      joinedAt,
      age = 30,
      medicalHistory = []
    } = patient;

    // 1. Severity score (0-10)
    const severityNormalized = Math.min(10, Math.max(0, severityScore));

    // 2. Waiting time score (increases over time)
    const waitMinutes = (Date.now() - new Date(joinedAt).getTime()) / (1000 * 60);
    const waitingScore = Math.min(10, waitMinutes * 0.1);

    // 3. Medical history score
    let historyScore = 0;
    if (medicalHistory.length > 0) {
      const criticalConditions = ['heart disease', 'diabetes', 'asthma', 'cancer'];
      medicalHistory.forEach(h => {
        if (criticalConditions.some(c => h.toLowerCase().includes(c))) {
          historyScore += 2;
        }
      });
    }
    historyScore = Math.min(10, historyScore);

    // 4. Age factor
    let ageScore = 0;
    if (age > 65) ageScore = 3;
    else if (age < 12) ageScore = 2;
    else if (age > 50) ageScore = 1;

    // 5. Abuse penalty (reduces priority)
    const abusePenalty = abuseScore * 5; // Max 5 points reduction

    // Calculate weighted score
    let priorityScore = 
      (severityNormalized * this.weights.severity) +
      (waitingScore * this.weights.waitingTime) +
      (historyScore * this.weights.medicalHistory) +
      (ageScore * this.weights.age) -
      (abusePenalty * this.weights.abusePenalty);

    // Ensure within bounds
    priorityScore = Math.min(10, Math.max(0, priorityScore));

    return {
      priorityScore: parseFloat(priorityScore.toFixed(1)),
      components: {
        severity: severityNormalized,
        waitingTime: parseFloat(waitingScore.toFixed(1)),
        medicalHistory: historyScore,
        age: ageScore,
        abusePenalty
      },
      waitMinutes: Math.round(waitMinutes),
      estimatedWaitTime: this.estimateWaitTime(priorityScore, queueEntry.position)
    };
  }

  /**
   * Estimate wait time based on priority
   */
  estimateWaitTime(priorityScore, position = 0) {
    // Higher priority = shorter wait
    const baseWait = position * 5; // 5 minutes per position
    const priorityFactor = (10 - priorityScore) / 10;
    return Math.round(baseWait * (0.5 + priorityFactor));
  }
}

module.exports = new PriorityAlgorithm();