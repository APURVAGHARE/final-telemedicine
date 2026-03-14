const User = require('./User');
const Patient = require('./Patient');
const Doctor = require('./Doctor');
const Queue = require('./Queue');
const Consultation = require('./Consultation');

// Define all associations here
const defineAssociations = () => {
    // User - Patient (one-to-one)
    User.hasOne(Patient, { foreignKey: 'userId' });
    Patient.belongsTo(User, { foreignKey: 'userId' });

    // User - Doctor (one-to-one)
    User.hasOne(Doctor, { foreignKey: 'userId' });
    Doctor.belongsTo(User, { foreignKey: 'userId' });

    // Patient - Queue (one-to-many)
    Patient.hasMany(Queue, { foreignKey: 'patientId' });
    Queue.belongsTo(Patient, { foreignKey: 'patientId' });

    // Doctor - Queue (one-to-many)
    Doctor.hasMany(Queue, { foreignKey: 'doctorId' });
    Queue.belongsTo(Doctor, { foreignKey: 'doctorId' });

    // Patient - Consultation (one-to-many)
    Patient.hasMany(Consultation, { foreignKey: 'patientId' });
    Consultation.belongsTo(Patient, { foreignKey: 'patientId' });

    // Doctor - Consultation (one-to-many)
    Doctor.hasMany(Consultation, { foreignKey: 'doctorId' });
    Consultation.belongsTo(Doctor, { foreignKey: 'doctorId' });

    // Queue - Consultation (one-to-one)
    Queue.hasOne(Consultation, { foreignKey: 'queueId' });
    Consultation.belongsTo(Queue, { foreignKey: 'queueId' });

    console.log('✅ Model associations defined');
};

module.exports = defineAssociations;