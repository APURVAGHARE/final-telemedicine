// Patient Dashboard 
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { format } from 'date-fns';

const PatientDashboard = ({ user, onLogout, socket }) => {
  const [activeTab, setActiveTab] = useState('queue');
  const [queueStatus, setQueueStatus] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEmergencyWarning, setShowEmergencyWarning] = useState(false);

  // Indian patient names for demo
  const indianPatients = [
    { name: 'Rahul Sharma', age: 32, gender: 'male' },
    { name: 'Priya Patel', age: 28, gender: 'female' },
    { name: 'Amit Kumar', age: 45, gender: 'male' },
    { name: 'Sunita Reddy', age: 52, gender: 'female' },
    { name: 'Vikram Singh', age: 38, gender: 'male' },
    { name: 'Neha Gupta', age: 29, gender: 'female' },
    { name: 'Rajesh Verma', age: 58, gender: 'male' },
    { name: 'Anjali Desai', age: 34, gender: 'female' }
  ];

  // Random patient for demo
  const randomPatient = indianPatients[Math.floor(Math.random() * indianPatients.length)];

  useEffect(() => {
    fetchQueueStatus();
    fetchAppointments();
    fetchHistory();

    // Socket listeners
    socket.on('queue-updated', (data) => {
      setQueueStatus(data);
      toast('Your queue position has been updated!', { icon: '🔄' });
    });

    socket.on('estimated-time-updated', (data) => {
      toast.info(`⏱️ Your estimated wait time is now ${data.estimatedTime} minutes`);
    });

    socket.on('doctor-assigned', (data) => {
      toast.success(`👨‍⚕️ Dr. ${data.doctorName} has been assigned to you`);
    });

    return () => {
      socket.off('queue-updated');
      socket.off('estimated-time-updated');
      socket.off('doctor-assigned');
    };
  }, []);

  const fetchQueueStatus = async () => {
    try {
      // Mock data
      setQueueStatus({
        position: 3,
        patientsAhead: 2,
        estimatedWaitTime: 15,
        assignedDoctor: 'Dr. Rajesh Kumar',
        specialization: 'Cardiology',
        emergencyLevel: 2,
        status: 'waiting'
      });
    } catch (error) {
      console.error('Error fetching queue status:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    // Mock appointments
    setAppointments([
      {
        id: 1,
        doctorName: 'Dr. Priya Sharma',
        specialization: 'General Medicine',
        date: new Date(2024, 2, 20, 10, 30),
        status: 'confirmed',
        mode: 'video'
      },
      {
        id: 2,
        doctorName: 'Dr. Vikram Singh',
        specialization: 'Pediatrics',
        date: new Date(2024, 2, 22, 14, 0),
        status: 'pending',
        mode: 'chat'
      }
    ]);
  };

  const fetchHistory = async () => {
    // Mock history
    setHistory([
      {
        id: 1,
        date: new Date(2024, 1, 15),
        doctorName: 'Dr. Sanjay Gupta',
        specialization: 'Orthopedics',
        symptoms: 'Joint pain',
        duration: 20,
        prescription: 'Pain relief medication prescribed'
      },
      {
        id: 2,
        date: new Date(2024, 1, 5),
        doctorName: 'Dr. Deepa Patel',
        specialization: 'Dermatology',
        symptoms: 'Skin rash',
        duration: 15,
        prescription: 'Antihistamine cream prescribed'
      }
    ]);
  };

  const handleJoinQueue = () => {
    window.location.href = '/patient/join-queue';
  };

  const handleBookAppointment = () => {
    window.location.href = '/patient/book-appointment';
  };

  const handleCancelQueue = async () => {
    if (window.confirm('Are you sure you want to leave the queue?')) {
      toast.success('You have been removed from the queue');
      setQueueStatus(null);
    }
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
              {user?.name?.charAt(0)}
            </div>
            <div>
              <p style={{ color: 'white', fontWeight: '500' }}>{user?.name || randomPatient.name}</p>
              <p style={{ color: 'var(--gray-400)', fontSize: '12px' }}>Patient</p>
            </div>
          </div>
        </div>

        <nav>
          <Link to="/patient" style={{ textDecoration: 'none' }}>
            <div className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                 onClick={() => setActiveTab('dashboard')}
                 style={{
                   padding: '12px 20px',
                   color: activeTab === 'dashboard' ? 'var(--secondary)' : 'var(--gray-400)',
                   background: activeTab === 'dashboard' ? 'rgba(78, 205, 196, 0.1)' : 'transparent',
                   borderLeft: activeTab === 'dashboard' ? '3px solid var(--secondary)' : 'none',
                   cursor: 'pointer',
                   transition: 'all 0.3s ease'
                 }}>
              <i className="fas fa-home" style={{ marginRight: '10px' }}></i>
              Dashboard
            </div>
          </Link>

          <Link to="/patient/join-queue" style={{ textDecoration: 'none' }}>
            <div className="sidebar-item"
                 style={{
                   padding: '12px 20px',
                   color: 'var(--gray-400)',
                   cursor: 'pointer',
                   transition: 'all 0.3s ease'
                 }}>
              <i className="fas fa-users" style={{ marginRight: '10px' }}></i>
              Join Queue
            </div>
          </Link>

          <Link to="/patient/book-appointment" style={{ textDecoration: 'none' }}>
            <div className="sidebar-item"
                 style={{
                   padding: '12px 20px',
                   color: 'var(--gray-400)',
                   cursor: 'pointer',
                   transition: 'all 0.3s ease'
                 }}>
              <i className="fas fa-calendar-alt" style={{ marginRight: '10px' }}></i>
              Book Appointment
            </div>
          </Link>

          <div className="sidebar-item"
               style={{
                 padding: '12px 20px',
                 color: 'var(--gray-400)',
                 cursor: 'pointer',
                 transition: 'all 0.3s ease'
               }}>
            <i className="fas fa-history" style={{ marginRight: '10px' }}></i>
            History
          </div>

          <div className="sidebar-item"
               onClick={onLogout}
               style={{
                 padding: '12px 20px',
                 color: 'var(--gray-400)',
                 cursor: 'pointer',
                 transition: 'all 0.3s ease',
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
          <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>
            Welcome back, {user?.name || randomPatient.name}! 👋
          </h2>
          <p style={{ opacity: 0.9 }}>
            {queueStatus ? 'You are in the queue' : 'Ready for your consultation?'}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(78, 205, 196, 0.1)', color: 'var(--secondary)' }}>
              <i className="fas fa-clock"></i>
            </div>
            <div className="stat-info">
              <h3>Total Visits</h3>
              <div className="value">{history.length + 5}</div>
              <div className="change positive">↑ 12% this month</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(255, 209, 102, 0.1)', color: 'var(--warning)' }}>
              <i className="fas fa-calendar-check"></i>
            </div>
            <div className="stat-info">
              <h3>Upcoming</h3>
              <div className="value">{appointments.length}</div>
              <div className="change">Next in 2 days</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(163, 228, 195, 0.1)', color: 'var(--success)' }}>
              <i className="fas fa-heartbeat"></i>
            </div>
            <div className="stat-info">
              <h3>Health Score</h3>
              <div className="value">85%</div>
              <div className="change positive">Good</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(108, 91, 123, 0.1)', color: 'var(--info)' }}>
              <i className="fas fa-rupee-sign"></i>
            </div>
            <div className="stat-info">
              <h3>Insurance</h3>
              <div className="value">Active</div>
              <div className="change">Expires Dec 2024</div>
            </div>
          </div>
        </div>

        {/* Queue Status */}
        {queueStatus ? (
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '16px' }}>Current Queue Status</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <div>
                <p style={{ color: 'var(--gray-600)', fontSize: '14px' }}>Your Position</p>
                <p style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--primary)' }}>
                  #{queueStatus.position}
                </p>
              </div>
              <div>
                <p style={{ color: 'var(--gray-600)', fontSize: '14px' }}>Patients Ahead</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{queueStatus.patientsAhead}</p>
              </div>
              <div>
                <p style={{ color: 'var(--gray-600)', fontSize: '14px' }}>Est. Wait Time</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--secondary)' }}>
                  {queueStatus.estimatedWaitTime} min
                </p>
              </div>
              <div>
                <p style={{ color: 'var(--gray-600)', fontSize: '14px' }}>Assigned Doctor</p>
                <p style={{ fontSize: '16px', fontWeight: 'bold' }}>{queueStatus.assignedDoctor}</p>
                <p style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{queueStatus.specialization}</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              <button className="btn btn-danger" onClick={handleCancelQueue}>
                <i className="fas fa-times"></i> Leave Queue
              </button>
              <button className="btn btn-primary">
                <i className="fas fa-info-circle"></i> View Details
              </button>
            </div>
          </div>
        ) : (
          <div className="card" style={{ marginBottom: '24px', textAlign: 'center', padding: '40px' }}>
            <i className="fas fa-user-md" style={{ fontSize: '48px', color: 'var(--gray-400)', marginBottom: '16px' }}></i>
            <h3 style={{ marginBottom: '8px' }}>Not in Queue</h3>
            <p style={{ color: 'var(--gray-600)', marginBottom: '20px' }}>
              Join the live queue for immediate consultation or book an appointment for later
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={handleJoinQueue}>
                <i className="fas fa-users"></i> Join Queue Now
              </button>
              <button className="btn btn-secondary" onClick={handleBookAppointment}>
                <i className="fas fa-calendar-alt"></i> Book Appointment
              </button>
            </div>
          </div>
        )}

        {/* Appointments */}
        <h3 style={{ marginBottom: '16px' }}>Upcoming Appointments</h3>
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          {appointments.map(apt => (
            <div key={apt.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '600' }}>{apt.doctorName}</h4>
                  <p style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{apt.specialization}</p>
                </div>
                <span className={`badge badge-${apt.status === 'confirmed' ? 'success' : 'warning'}`}>
                  {apt.status}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <i className="fas fa-calendar" style={{ color: 'var(--gray-500)' }}></i>
                  <span style={{ fontSize: '14px' }}>{format(apt.date, 'MMM dd, yyyy')}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <i className="fas fa-clock" style={{ color: 'var(--gray-500)' }}></i>
                  <span style={{ fontSize: '14px' }}>{format(apt.date, 'hh:mm a')}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <span className={`badge badge-info`} style={{ background: 'var(--secondary-light)', color: 'var(--primary)' }}>
                  <i className={`fas fa-${apt.mode === 'video' ? 'video' : 'comment'}`}></i> {apt.mode}
                </span>
                <button className="btn btn-outline" style={{ padding: '4px 12px', fontSize: '12px' }}>
                  Reschedule
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* History */}
        <h3 style={{ marginBottom: '16px', marginTop: '24px' }}>Recent Consultations</h3>
        <table className="queue-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Doctor</th>
              <th>Symptoms</th>
              <th>Duration</th>
              <th>Prescription</th>
            </tr>
          </thead>
          <tbody>
            {history.map(item => (
              <tr key={item.id}>
                <td>{format(item.date, 'dd MMM yyyy')}</td>
                <td>{item.doctorName}</td>
                <td>{item.symptoms}</td>
                <td>{item.duration} min</td>
                <td>
                  <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '12px' }}>
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientDashboard;