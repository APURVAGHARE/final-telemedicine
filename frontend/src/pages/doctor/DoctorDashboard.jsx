// Doctor Dashboard 
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const DoctorDashboard = ({ user, onLogout, socket }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isActive, setIsActive] = useState(true);
  const [currentPatient, setCurrentPatient] = useState(null);
  const [queue, setQueue] = useState([]);
  const [stats, setStats] = useState({
    totalPatients: 0,
    completedToday: 0,
    averageWaitTime: 0,
    nextPatient: null
  });
  const [loading, setLoading] = useState(true);
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  // Indian doctor names
  const doctorInfo = {
    name: user?.name || 'Dr. Rajesh Kumar',
    specialization: 'Cardiology',
    experience: 15,
    patientsToday: 8,
    rating: 4.8
  };

  // Mock queue data with Indian patient names
  const mockQueue = [
    {
      id: 1,
      patientName: 'Rahul Sharma',
      age: 45,
      gender: 'male',
      priority: 1,
      emergencyLevel: 5,
      symptoms: 'Chest pain, shortness of breath',
      waitTime: 5,
      predictedDuration: 25,
      status: 'waiting'
    },
    {
      id: 2,
      patientName: 'Priya Patel',
      age: 32,
      gender: 'female',
      priority: 2,
      emergencyLevel: 4,
      symptoms: 'Severe headache, blurred vision',
      waitTime: 8,
      predictedDuration: 20,
      status: 'waiting'
    },
    {
      id: 3,
      patientName: 'Amit Kumar',
      age: 58,
      gender: 'male',
      priority: 3,
      emergencyLevel: 3,
      symptoms: 'Joint pain, swelling',
      waitTime: 12,
      predictedDuration: 15,
      status: 'waiting'
    },
    {
      id: 4,
      patientName: 'Sunita Reddy',
      age: 62,
      gender: 'female',
      priority: 4,
      emergencyLevel: 2,
      symptoms: 'Regular checkup',
      waitTime: 15,
      predictedDuration: 10,
      status: 'waiting'
    }
  ];

  useEffect(() => {
    fetchQueueData();
    fetchStats();

    // Socket listeners
    socket.on('new-patient-added', (data) => {
      toast.info(`New patient added to queue: ${data.patientName}`);
      fetchQueueData();
      fetchStats();
    });

    socket.on('patient-started', (data) => {
      setCurrentPatient(data);
      setTimerActive(true);
      setTimer(0);
    });

    socket.on('queue-reordered', () => {
      toast.info('Queue has been reordered based on priority');
      fetchQueueData();
    });

    socket.on('doctor-status-changed', (data) => {
      if (data.doctorId === user?.id) {
        setIsActive(data.status === 'active');
      }
    });

    return () => {
      socket.off('new-patient-added');
      socket.off('patient-started');
      socket.off('queue-reordered');
      socket.off('doctor-status-changed');
    };
  }, []);

  // Timer effect
  useEffect(() => {
    let interval;
    if (timerActive) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const fetchQueueData = () => {
    setQueue(mockQueue.sort((a, b) => a.priority - b.priority));
    setLoading(false);
  };

  const fetchStats = () => {
    setStats({
      totalPatients: 24,
      completedToday: 8,
      averageWaitTime: 12,
      nextPatient: mockQueue[0]
    });
  };

  const handleStatusToggle = () => {
    const newStatus = !isActive;
    setIsActive(newStatus);
    
    socket.emit('doctor-status-change', {
      doctorId: user?.id,
      status: newStatus ? 'active' : 'inactive'
    });

    toast.success(`You are now ${newStatus ? 'active' : 'inactive'}`);
  };

  const handleStartSession = (patient) => {
    setCurrentPatient(patient);
    setTimerActive(true);
    setTimer(0);
    
    socket.emit('start-consultation', {
      patientId: patient.id,
      doctorId: user?.id,
      startTime: new Date()
    });

    navigate(`/doctor/consultation/${patient.id}`);
  };

  const handleViewQueue = () => {
    navigate('/doctor/queue');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ padding: '0 20px', marginBottom: '30px' }}>
          <h2 style={{ color: 'white', fontSize: '20px' }}>TeleMed Queue</h2>
        </div>

        <div style={{ padding: '0 20px', marginBottom: '30px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              background: 'var(--secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              fontWeight: 'bold'
            }}>
              {doctorInfo.name.charAt(0)}
            </div>
            <div>
              <p style={{ color: 'white', fontWeight: '500' }}>{doctorInfo.name}</p>
              <p style={{ color: 'var(--gray-400)', fontSize: '12px' }}>{doctorInfo.specialization}</p>
            </div>
          </div>
        </div>

        {/* Active/Inactive Toggle */}
        <div style={{ padding: '0 20px', marginBottom: '30px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255,255,255,0.1)',
            padding: '12px',
            borderRadius: 'var(--radius-md)'
          }}>
            <span style={{ color: 'white' }}>Status</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={isActive}
                onChange={handleStatusToggle}
              />
              <span className="slider"></span>
            </label>
          </div>
          <p style={{
            color: isActive ? 'var(--success)' : 'var(--danger)',
            fontSize: '12px',
            marginTop: '8px',
            textAlign: 'center'
          }}>
            {isActive ? '● Active - Accepting patients' : '○ Inactive - Not accepting patients'}
          </p>
        </div>

        <nav>
          <Link to="/doctor" style={{ textDecoration: 'none' }}>
            <div className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                 onClick={() => setActiveTab('dashboard')}
                 style={{
                   padding: '12px 20px',
                   color: activeTab === 'dashboard' ? 'var(--secondary)' : 'var(--gray-400)',
                   background: activeTab === 'dashboard' ? 'rgba(78, 205, 196, 0.1)' : 'transparent',
                   borderLeft: activeTab === 'dashboard' ? '3px solid var(--secondary)' : 'none',
                   cursor: 'pointer'
                 }}>
              <i className="fas fa-home" style={{ marginRight: '10px' }}></i>
              Dashboard
            </div>
          </Link>

          <Link to="/doctor/queue" style={{ textDecoration: 'none' }}>
            <div className="sidebar-item"
                 style={{
                   padding: '12px 20px',
                   color: 'var(--gray-400)',
                   cursor: 'pointer'
                 }}>
              <i className="fas fa-users" style={{ marginRight: '10px' }}></i>
              Queue Management
            </div>
          </Link>

          <div className="sidebar-item"
               style={{
                 padding: '12px 20px',
                 color: 'var(--gray-400)',
                 cursor: 'pointer'
               }}>
            <i className="fas fa-history" style={{ marginRight: '10px' }}></i>
            Patients History
          </div>

          <div className="sidebar-item"
               onClick={onLogout}
               style={{
                 padding: '12px 20px',
                 color: 'var(--gray-400)',
                 cursor: 'pointer',
                 marginTop: 'auto'
               }}>
            <i className="fas fa-sign-out-alt" style={{ marginRight: '10px' }}></i>
            Logout
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Welcome Banner */}
        <div className="card" style={{ 
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)',
          color: 'white',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>
                Good {new Date().getHours() < 12 ? 'Morning' : 'Afternoon'}, {doctorInfo.name}! 👨‍⚕️
              </h2>
              <p style={{ opacity: 0.9 }}>
                You have {queue.length} patients waiting in queue
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{doctorInfo.patientsToday}</div>
              <p style={{ opacity: 0.9 }}>Patients today</p>
            </div>
          </div>
        </div>

        {/* Current Session */}
        {currentPatient ? (
          <div className="card" style={{ marginBottom: '24px', border: '2px solid var(--secondary)' }}>
            <h3 style={{ marginBottom: '16px' }}>Current Session</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4>{currentPatient.patientName}</h4>
                <p style={{ color: 'var(--gray-600)' }}>
                  {currentPatient.age} years • {currentPatient.gender} • Emergency Level {currentPatient.emergencyLevel}
                </p>
                <p><strong>Symptoms:</strong> {currentPatient.symptoms}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '36px', fontWeight: 'bold', color: 'var(--secondary)' }}>
                  {formatTime(timer)}
                </div>
                <p style={{ color: 'var(--gray-600)' }}>Session Duration</p>
                <button
                  className="btn btn-primary"
                  onClick={() => navigate(`/doctor/consultation/${currentPatient.id}`)}
                >
                  Go to Session
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="card" style={{ marginBottom: '24px', textAlign: 'center', padding: '30px' }}>
            <i className="fas fa-user-md" style={{ fontSize: '48px', color: 'var(--gray-400)', marginBottom: '16px' }}></i>
            <h3>No Active Session</h3>
            <p style={{ color: 'var(--gray-600)', marginBottom: '16px' }}>
              You have {queue.length} patients waiting. Start a session when ready.
            </p>
            {queue.length > 0 && (
              <button className="btn btn-primary" onClick={() => handleStartSession(queue[0])}>
                Start Next Patient
              </button>
            )}
          </div>
        )}

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(78, 205, 196, 0.1)', color: 'var(--secondary)' }}>
              <i className="fas fa-clock"></i>
            </div>
            <div className="stat-info">
              <h3>Avg Wait Time</h3>
              <div className="value">{stats.averageWaitTime} min</div>
              <div className="change negative">↓ 2 min from yesterday</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(255, 209, 102, 0.1)', color: 'var(--warning)' }}>
              <i className="fas fa-users"></i>
            </div>
            <div className="stat-info">
              <h3>In Queue</h3>
              <div className="value">{queue.length}</div>
              <div className="change">3 high priority</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(163, 228, 195, 0.1)', color: 'var(--success)' }}>
              <i className="fas fa-check-circle"></i>
            </div>
            <div className="stat-info">
              <h3>Completed Today</h3>
              <div className="value">{stats.completedToday}</div>
              <div className="change positive">↑ 2 vs yesterday</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(108, 91, 123, 0.1)', color: 'var(--info)' }}>
              <i className="fas fa-star"></i>
            </div>
            <div className="stat-info">
              <h3>Rating</h3>
              <div className="value">{doctorInfo.rating}/5</div>
              <div className="change positive">Excellent</div>
            </div>
          </div>
        </div>

        {/* Queue List */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>Current Queue</h3>
          <button className="btn btn-outline" onClick={handleViewQueue}>
            View Full Queue <i className="fas fa-arrow-right"></i>
          </button>
        </div>

        <table className="queue-table">
          <thead>
            <tr>
              <th>Priority</th>
              <th>Patient</th>
              <th>Emergency</th>
              <th>Symptoms</th>
              <th>Wait Time</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {queue.slice(0, 5).map(patient => (
              <tr key={patient.id}>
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
                  <span className={`badge badge-${patient.emergencyLevel >= 4 ? 'danger' : 'warning'}`}>
                    Level {patient.emergencyLevel}
                  </span>
                </td>
                <td>{patient.symptoms.substring(0, 30)}...</td>
                <td>
                  <span style={{ color: patient.waitTime > 15 ? 'var(--danger)' : 'inherit' }}>
                    {patient.waitTime} min
                  </span>
                </td>
                <td>
                  <button
                    className="btn btn-primary"
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                    onClick={() => handleStartSession(patient)}
                    disabled={!isActive || currentPatient}
                  >
                    Start
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Performance Chart Placeholder */}
        <div className="card" style={{ marginTop: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Today's Performance</h3>
          <div style={{ 
            height: '200px',
            background: 'linear-gradient(90deg, var(--secondary) 0%, var(--secondary-light) 100%)',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            opacity: 0.8
          }}>
            <i className="fas fa-chart-line" style={{ fontSize: '48px', marginRight: '16px' }}></i>
            <span>Performance chart will be displayed here</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;