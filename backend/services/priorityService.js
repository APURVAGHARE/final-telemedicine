/**
 * Dynamic Priority Queue Service
 * Calculates priority scores based on multiple factors
 */

class PriorityService {
  constructor() {
    // Weight factors (must sum to 1.0)
    this.weights = {
      severity: 0.40,      // Severity score from triage
      waitingTime: 0.30,    // How long they've waited (aging)
      doctorMatch: 0.20,    // Specialist match
      consultationTime: 0.10 // Shorter consultations slightly preferred
    };

    // Aging factor from env
    this.agingFactor = process.env.AGING_FACTOR || 0.05;
  }

  /**
   * Calculate priority score (higher = more urgent)
   * Formula: 
   * Priority = (Severity * 0.4) + (WaitingTime * 0.3) + (DoctorMatch * 0.2) + (10 - PredictedTime) * 0.1
   */
  calculatePriority(patient, queueEntry, doctorMatch = 0) {
    const {
      severityScore = 0,
      joinedAt,
      predictedConsultationTime = 15
    } = queueEntry;

    // Calculate waiting time in minutes
    const waitMinutes = (Date.now() - new Date(joinedAt).getTime()) / (1000 * 60);
    
    // Waiting time score (increases with time, max 10)
    const waitingTimeScore = Math.min(10, waitMinutes * this.agingFactor);

    // Severity score is already 0-10
    const severityScore_normalized = Math.min(10, severityScore);

    // Doctor match (0 or 5 points)
    const doctorMatchScore = doctorMatch ? 5 : 0;

    // Consultation time score (shorter is better)
    const consultationScore = Math.max(0, 10 - predictedConsultationTime / 3);

    // Calculate weighted score
    let priorityScore = 
      (severityScore_normalized * this.weights.severity) +
      (waitingTimeScore * this.weights.waitingTime) +
      (doctorMatchScore * this.weights.doctorMatch) +
      (consultationScore * this.weights.consultationTime);

    // Normalize to 0-10 scale
    priorityScore = Math.min(10, Math.max(0, priorityScore));

    return {
      priorityScore: parseFloat(priorityScore.toFixed(2)),
      components: {
        severity: severityScore_normalized,
        waitingTime: waitingTimeScore,
        doctorMatch: doctorMatchScore,
        consultationTime: consultationScore
      },
      waitMinutes: Math.round(waitMinutes)
    };
  }

  /**
   * Recalculate priorities for all waiting patients
   * Called periodically to apply aging
   */
  async recalculateQueuePriorities(queueEntries) {
    const updatedEntries = queueEntries.map(entry => {
      const waitMinutes = (Date.now() - new Date(entry.joinedAt).getTime()) / (1000 * 60);
      const waitingTimeScore = Math.min(10, waitMinutes * this.agingFactor);
      
      // Update priority with new waiting time
      const oldPriority = entry.priorityScore || 0;
      const newPriority = oldPriority + (waitingTimeScore * 0.1);
      
      return {
        ...entry,
        priorityScore: Math.min(10, newPriority),
        waitingTimePriority: waitingTimeScore
      };
    });

    // Sort by priority (highest first)
    return updatedEntries.sort((a, b) => b.priorityScore - a.priorityScore);
  }

  /**
   * Get recommended action based on priority
   */
  getRecommendation(priorityScore) {
    if (priorityScore >= 8) {
      return 'IMMEDIATE';
    } else if (priorityScore >= 6) {
      return 'URGENT';
    } else if (priorityScore >= 4) {
      return 'NORMAL';
    } else {
      return 'LOW';
    }
  }
}

module.exports = new PriorityService();