// Doctor Model 
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Doctor = sequelize.define('Doctor', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  specialization: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  experience: {
    type: DataTypes.INTEGER
  },
  licenseNumber: {
    type: DataTypes.STRING(50)
  },
  isAvailable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  currentPatientId: {
    type: DataTypes.INTEGER
  },
  consultationStartTime: {
    type: DataTypes.DATE
  },
  patientsServed: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  averageConsultationTime: {
    type: DataTypes.FLOAT,
    defaultValue: 15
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
  tableName: 'doctors',
  timestamps: true
});

module.exports = Doctor;