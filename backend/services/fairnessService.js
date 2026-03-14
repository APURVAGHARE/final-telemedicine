/**
 * Fairness Service
 * Prevents starvation of low-priority patients
 */

class FairnessService {
  constructor() {
    this.maxWaitTime = process.env.MAX_WAIT_TIME_MINUTES || 60;
    this.agingFactor = process.env.AGING_FACTOR || 0.05;
  }

  /**
   * Check for starvation risk
   */
  checkStarvationRisk(queueEntries) {
    const now = Date.now();
    const starvingPatients = [];

    queueEntries.forEach(entry => {
      const waitMinutes = (now - new Date(entry.joinedAt).getTime()) / (1000 * 60);
      
      if (waitMinutes > this.maxWaitTime) {
        starvingPatients.push({
          ...entry,
          waitMinutes,
          priority: entry.priorityScore,
          recommendedBoost: this.calculateFairnessBoost(waitMinutes)
        });
      }
    });

    return starvingPatients;
  }

  /**
   * Calculate fairness boost for starving patients
   */
  calculateFairnessBoost(waitMinutes) {
    // Exponential boost after max wait time
    const excessWait = Math.max(0, waitMinutes - this.maxWaitTime);
    return Math.min(3, excessWait * 0.1);
  }

  /**
   * Apply fairness mechanism to queue
   * Boosts priority of patients waiting too long
   */
  applyFairness(queueEntries) {
    const now = Date.now();
    
    return queueEntries.map(entry => {
      const waitMinutes = (now - new Date(entry.joinedAt).getTime()) / (1000 * 60);
      
      if (waitMinutes > this.maxWaitTime) {
        const boost = this.calculateFairnessBoost(waitMinutes);
        return {
          ...entry,
          priorityScore: Math.min(10, entry.priorityScore + boost),
          fairnessBoost: boost,
          agingFactor: this.agingFactor
        };
      }
      
      return entry;
    });
  }

  /**
   * Calculate fairness index (0-1)
   * Higher is more fair
   */
  calculateFairnessIndex(queueEntries) {
    if (queueEntries.length === 0) return 1;

    const now = Date.now();
    let totalWait = 0;
    let maxWait = 0;

    queueEntries.forEach(entry => {
      const waitMinutes = (now - new Date(entry.joinedAt).getTime()) / (1000 * 60);
      totalWait += waitMinutes;
      maxWait = Math.max(maxWait, waitMinutes);
    });

    const avgWait = totalWait / queueEntries.length;
    
    // Fairness index = 1 - (maxWait - avgWait) / maxWait
    if (maxWait === 0) return 1;
    
    return 1 - ((maxWait - avgWait) / maxWait);
  }
}

module.exports = new FairnessService();