// Queue Model 
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Queue = sequelize.define('Queue', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  patientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'patients',
      key: 'id'
    }
  },
  doctorId: {
    type: DataTypes.INTEGER,
    references: {
      model: 'doctors',
      key: 'id'
    }
  },
  symptoms: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  painLevel: {
    type: DataTypes.INTEGER,
    validate: {
      min: 1,
      max: 10
    }
  },
  severityScore: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0
  },
  basePriority: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  priorityScore: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    index: true
  },
  waitingTimePriority: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  predictedConsultationTime: {
    type: DataTypes.INTEGER,
    defaultValue: 15
  },
  status: {
    type: DataTypes.ENUM('waiting', 'assigned', 'in-progress', 'completed', 'cancelled'),
    defaultValue: 'waiting',
    index: true
  },
  joinedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  startedAt: {
    type: DataTypes.DATE
  },
  completedAt: {
    type: DataTypes.DATE
  },
  actualWaitTime: {
    type: DataTypes.INTEGER
  },
  actualConsultationTime: {
    type: DataTypes.INTEGER
  },
  agingFactor: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'queue',
  timestamps: true,
  indexes: [
    {
      fields: ['status', 'priorityScore', 'joinedAt']
    }
  ]
});

module.exports = Queue;