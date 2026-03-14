// Consultation Model 
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Consultation = sequelize.define('Consultation', {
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
    allowNull: false,
    references: {
      model: 'doctors',
      key: 'id'
    }
  },
  queueId: {
    type: DataTypes.INTEGER,
    references: {
      model: 'queue',
      key: 'id'
    }
  },
  symptoms: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  diagnosis: {
    type: DataTypes.TEXT
  },
  prescription: {
    type: DataTypes.TEXT
  },
  notes: {
    type: DataTypes.TEXT
  },
  startedAt: {
    type: DataTypes.DATE
  },
  endedAt: {
    type: DataTypes.DATE
  },
  duration: {
    type: DataTypes.INTEGER
  },
  verifiedSeverity: {
    type: DataTypes.FLOAT
  },
  wasEmergency: {
    type: DataTypes.BOOLEAN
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
  tableName: 'consultations',
  timestamps: true
});

module.exports = Consultation;