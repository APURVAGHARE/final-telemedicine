// Patient Model 
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Patient = sequelize.define('Patient', {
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
  age: {
    type: DataTypes.INTEGER
  },
  gender: {
    type: DataTypes.ENUM('male', 'female', 'other')
  },
  medicalHistory: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  misuseScore: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  criticalReports: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  lastVisit: {
    type: DataTypes.DATE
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
  tableName: 'patients',
  timestamps: true
});

module.exports = Patient;