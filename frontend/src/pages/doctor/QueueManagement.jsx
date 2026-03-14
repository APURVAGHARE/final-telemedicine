// Queue Management 
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const QueueManagement = ({ user, socket }) => {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('priority');
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  // Mock queue data with Indian patients
  const mockQueue = [
    {
      id: 1,
      patientName: 'Rahul Sharma',
      age: 45,
      gender: 'male',
      priority: 1,
      emergencyLevel: 5,
      symptoms: 'Chest pain, shortness of breath, dizziness',
      medicalHistory: ['Hypertension', 'Diabetes'],
      waitTime: 5,
      predictedDuration: 25,
      status: 'waiting',
      estimatedStart: '10:05 AM',
      consultationMode: 'video'
    },
    {
      id: 2,
      patientName: 'Priya Patel',
      age: 32,
      gender: 'female',
      priority: 2,
      emergencyLevel: 4,
      symptoms: 'Severe headache, blurred vision, nausea',
      medicalHistory: ['Migraine'],
      waitTime: 8,
      predictedDuration: 20,
      status: 'waiting',
      estimatedStart: '10:25 AM',
      consultationMode: 'video'
    },
    {
      id: 3,
      patientName: 'Amit Kumar',
      age: 58,
      gender: 'male',
      priority: 3,
      emergencyLevel: 3,
      symptoms: 'Joint pain, swelling in knees',
      medicalHistory: ['Arthritis'],
      waitTime: 12,
      predictedDuration: 15,
      status: 'waiting',
      estimatedStart: '10:40 AM',
      consultationMode: 'chat'
    },
    {
      id: 4,
      patientName: 'Sunita Reddy',
      age: 62,
      gender: 'female',
      priority: 4,
      emergencyLevel: 2,
      symptoms: 'Regular checkup, mild fatigue',
      medicalHistory: ['Thyroid'],
      waitTime: 15,
      predictedDuration: 10,
      status: 'waiting',
      estimatedStart: '11:00 AM',
      consultationMode: 'audio'
    },
    {
      id: 5,
      patientName: 'Vikram Singh',
      age: 35,
      gender: 'male',
      priority: 5,
      emergencyLevel: 1,
      symptoms: 'Skin rash, itching',
      medicalHistory: [],
      waitTime: 18,
      predictedDuration: 12,
      status: 'waiting',
      estimatedStart: '11:15 AM',
      consultationMode: 'video'
    },
    {
      id: 6,
      patientName: 'Neha Gupta',
      age: 28,
      gender: 'female',
      priority: 1,
      emergencyLevel: 5,
      symptoms: 'Difficulty breathing, wheezing',
      medicalHistory: ['Asthma'],
      waitTime: 2,
      predictedDuration: 30,
      status: 'in-progress',
      consultationMode: 'video',
      startedAt: '09:45 AM'
    }
  ];

  useEffect(() => {
    fetchQueue();

    // Socket listeners
    socket.on('queue-updated', (updatedQueue) => {
      setQueue(updatedQueue);
      toast.info('Queue has been updated');
    });

    socket.on('patient-priority-updated', (data) => {
      toast.info(`Patient priority updated due to wait time`);
      fetchQueue();
    });

    return () => {
      socket.off('queue-updated');
      socket.off('patient-priority-updated');
    };
  }, []);

  const fetchQueue = () => {
    setQueue(mockQueue);
    setLoading(false);
  };

  const handleStartSession = (patient) => {
    if (patient.status !== 'waiting') {
      toast.error('This patient is already in progress');
      return;
    }

    socket.emit('start-consultation', {
      patientId: patient.id,
      doctorId: user?.id,
      startTime: new Date()
    });

    navigate(`/doctor/consultation/${patient.id}`);
  };

  const handleReorderQueue = () => {
    const reordered = [...queue].sort((a, b) => {
      if (sortBy === 'priority') {
        return a.priority - b.priority;
      } else if (sortBy === 'emergency') {
        return b.emergencyLevel - a.emergencyLevel;
      } else {
        return a.waitTime - b.waitTime;
      }
    });
    
    setQueue(reordered);
    toast.success('Queue reordered');
    
    socket.emit('queue-reordered', { doctorId: user?.id });
  };

  const handleEmergencyOverride = (patient) => {
    if (patient.emergencyLevel < 4) {
      toast.error('Emergency override only for Level 4-5 patients');
      return;
    }

    const updatedQueue = queue.map(p => {
      if (p.id === patient.id) {
        return { ...p, priority: 1 };
      }
      return p;
    });

    setQueue(updatedQueue.sort((a, b) => a.priority - b.priority));
    toast.warning(`Emergency override applied to ${patient.patientName}`);
    
    socket.emit('emergency-override', {
      patientId: patient.id,
      doctorId: user?.id
    });
  };

  const filteredQueue = queue.filter(p => 
    filter === 'all' ? true : p.status === filter
  );

  const getEmergencyColor = (level) => {
    if (level >= 4) return 'var(--danger)';
    if (level >= 3) return 'var(--warning)';
    return 'var(--success)';
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ padding: '0 20px', marginBottom: '30px' }}>
          <h2 style={{ color: 'white', fontSize: '20px' }}>TeleMed Queue</h2>
        </div>
        <nav>
          <Link to="/doctor" style={{ textDecoration: 'none' }}>
            <div className="sidebar-item"
                 style={{
                   padding: '12px 20px',
                   color: 'var(--gray-400)',
                   cursor: 'pointer'
                 }}>
              <i className="fas fa-home" style={{ marginRight: '10px' }}></i>
              Dashboard
            </div>
          </Link>
          <Link to="/doctor/queue" style={{ textDecoration: 'none' }}>
            <div className="sidebar-item active"
                 style={{
                   padding: '12px 20px',
                   color: 'var(--secondary)',
                   background: 'rgba(78, 205, 196, 0.1)',
                   borderLeft: '3px solid var(--secondary)',
                   cursor: 'pointer'
                 }}>
              <i className="fas fa-users" style={{ marginRight: '10px' }}></i>
              Queue Management
            </div>
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2>Queue Management</h2>
          <div style={{ display: 'flex', gap: '10px' }}>
            <select
              className="form-input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ width: '150px' }}
            >
              <option value="priority">Sort by Priority</option>
              <option value="emergency">Sort by Emergency</option>
              <option value="waitTime">Sort by Wait Time</option>
            </select>
            <button className="btn btn-secondary" onClick={handleReorderQueue}>
              <i className="fas fa-sort"></i> Apply Sort
            </button>
            <select
              className="form-input"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{ width: '150px' }}
            >
              <option value="all">All Patients</option>
              <option value="waiting">Waiting</option>
              <option value="in-progress">In Progress</option>
            </select>
          </div>
        </div>

        {/* Queue Stats */}
        <div className="stats-grid" style={{ marginBottom: '24px' }}>
          <div className="stat-card">
            <div className="stat-info">
              <h3>Total in Queue</h3>
              <div className="value">{queue.filter(p => p.status === 'waiting').length}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <h3>High Priority</h3>
              <div className="value">{queue.filter(p => p.priority <= 2).length}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <h3>Avg Wait Time</h3>
              <div className="value">
                {Math.round(queue.filter(p => p.status === 'waiting').reduce((acc, p) => acc + p.waitTime, 0) / 
                  queue.filter(p => p.status === 'waiting').length)} min
              </div>
            </div>
          </div>
        </div>

        {/* Queue Table */}
        <table className="queue-table">
          <thead>
            <tr>
              <th>Priority</th>
              <th>Patient</th>
              <th>Emergency</th>
              <th>Symptoms</th>
              <th>Wait Time</th>
              <th>Est. Duration</th>
              <th>Mode</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredQueue.map(patient => (
              <tr key={patient.id} style={{
                background: patient.status === 'in-progress' ? 'rgba(78, 205, 196, 0.1)' : 'white'
              }}>
                <td>
                  <span className={`priority-${patient.priority}`} style={{
                    display: 'inline-block',
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    textAlign: 'center',
                    lineHeight: '30px',
                    fontWeight: 'bold'
                  }}>
                    {patient.priority}
                  </span>
                </td>
                <td>
                  <div>
                    <strong>{patient.patientName}</strong>
                    <div style={{ fontSize: '12px', color: 'var(--gray-600)' }}>
                      {patient.age} yrs • {patient.gender}
                    </div>
                  </div>
                </td>
                <td>
                  <span style={{
                    background: getEmergencyColor(patient.emergencyLevel),
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    Level {patient.emergencyLevel}
                  </span>
                </td>
                <td>
                  <div>
                    {patient.symptoms.substring(0, 30)}...
                    <button
                      className="btn btn-outline"
                      style={{ marginLeft: '8px', padding: '2px 6px', fontSize: '10px' }}
                      onClick={() => {
                        setSelectedPatient(patient);
                        setShowDetails(true);
                      }}
                    >
                      Details
                    </button>
                  </div>
                </td>
                <td>
                  <span style={{
                    color: patient.waitTime > 15 ? 'var(--danger)' : 'inherit',
                    fontWeight: patient.waitTime > 15 ? 'bold' : 'normal'
                  }}>
                    {patient.waitTime} min
                    {patient.waitTime > 15 && (
                      <i className="fas fa-exclamation-triangle" style={{ marginLeft: '4px', color: 'var(--danger)' }}></i>
                    )}
                  </span>
                </td>
                <td>{patient.predictedDuration} min</td>
                <td>
                  <i className={`fas fa-${patient.consultationMode === 'video' ? 'video' : 
                    patient.consultationMode === 'chat' ? 'comment' : 'phone'}`}
                    style={{ color: 'var(--secondary)' }}>
                  </i>
                </td>
                <td>
                  {patient.status === 'waiting' ? (
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        className="btn btn-primary"
                        style={{ padding: '4px 8px', fontSize: '12px' }}
                        onClick={() => handleStartSession(patient)}
                      >
                        Start
                      </button>
                      {patient.emergencyLevel >= 4 && (
                        <button
                          className="btn btn-danger"
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                          onClick={() => handleEmergencyOverride(patient)}
                        >
                          <i className="fas fa-exclamation"></i>
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="badge badge-info">In Progress</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Patient Details Modal */}
        {showDetails && selectedPatient && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }} onClick={() => setShowDetails(false)}>
            <div className="card" style={{ maxWidth: '500px', width: '90%' }} onClick={e => e.stopPropagation()}>
              <h3 style={{ marginBottom: '16px' }}>Patient Details</h3>
              
              <div style={{ marginBottom: '16px' }}>
                <p><strong>Name:</strong> {selectedPatient.patientName}</p>
                <p><strong>Age/Gender:</strong> {selectedPatient.age} / {selectedPatient.gender}</p>
                <p><strong>Emergency Level:</strong> {selectedPatient.emergencyLevel}</p>
                <p><strong>Symptoms:</strong> {selectedPatient.symptoms}</p>
                <p><strong>Medical History:</strong> {selectedPatient.medicalHistory?.join(', ') || 'None'}</p>
                <p><strong>Consultation Mode:</strong> {selectedPatient.consultationMode}</p>
                <p><strong>Estimated Start:</strong> {selectedPatient.estimatedStart}</p>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={() => setShowDetails(false)}>
                  Close
                </button>
                {selectedPatient.status === 'waiting' && (
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setShowDetails(false);
                      handleStartSession(selectedPatient);
                    }}
                  >
                    Start Consultation
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QueueManagement;