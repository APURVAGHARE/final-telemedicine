// Queue Monitor 
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const QueueMonitor = ({ user, socket }) => {
  const [queues, setQueues] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedQueue, setSelectedQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [alertModal, setAlertModal] = useState(null);

  // Mock data for queues across specializations
  const mockQueues = [
    {
      id: 1,
      specialization: 'Cardiology',
      doctor: 'Dr. Rajesh Kumar',
      patients: [
        { id: 101, name: 'Rahul Sharma', age: 45, emergencyLevel: 5, waitTime: 5, status: 'waiting', priority: 1 },
        { id: 102, name: 'Priya Patel', age: 32, emergencyLevel: 3, waitTime: 12, status: 'waiting', priority: 3 },
        { id: 103, name: 'Amit Kumar', age: 58, emergencyLevel: 2, waitTime: 18, status: 'waiting', priority: 4 },
        { id: 104, name: 'Sunita Reddy', age: 62, emergencyLevel: 4, waitTime: 8, status: 'in-progress', priority: 2 }
      ],
      totalPatients: 4,
      avgWaitTime: 10.75,
      doctorActive: true,
      doctorStatus: 'active'
    },
    {
      id: 2,
      specialization: 'General Medicine',
      doctor: 'Dr. Priya Sharma',
      patients: [
        { id: 201, name: 'Vikram Singh', age: 35, emergencyLevel: 2, waitTime: 3, status: 'waiting', priority: 4 },
        { id: 202, name: 'Neha Gupta', age: 28, emergencyLevel: 1, waitTime: 8, status: 'waiting', priority: 5 },
        { id: 203, name: 'Rajesh Verma', age: 52, emergencyLevel: 3, waitTime: 15, status: 'waiting', priority: 3 },
        { id: 204, name: 'Anjali Desai', age: 41, emergencyLevel: 4, waitTime: 6, status: 'in-progress', priority: 2 },
        { id: 205, name: 'Deepak Malhotra', age: 48, emergencyLevel: 2, waitTime: 20, status: 'waiting', priority: 4 }
      ],
      totalPatients: 5,
      avgWaitTime: 10.4,
      doctorActive: true,
      doctorStatus: 'active'
    },
    {
      id: 3,
      specialization: 'Pediatrics',
      doctor: 'Dr. Vikram Singh',
      patients: [
        { id: 301, name: 'Aarav Sharma', age: 5, emergencyLevel: 4, waitTime: 2, status: 'waiting', priority: 2 },
        { id: 302, name: 'Ishita Patel', age: 8, emergencyLevel: 3, waitTime: 7, status: 'waiting', priority: 3 },
        { id: 303, name: 'Rohan Kumar', age: 12, emergencyLevel: 2, waitTime: 12, status: 'waiting', priority: 4 },
        { id: 304, name: 'Kavya Singh', age: 3, emergencyLevel: 5, waitTime: 15, status: 'waiting', priority: 1 }
      ],
      totalPatients: 4,
      avgWaitTime: 9,
      doctorActive: false,
      doctorStatus: 'inactive'
    },
    {
      id: 4,
      specialization: 'Orthopedics',
      doctor: 'Dr. Sanjay Gupta',
      patients: [
        { id: 401, name: 'Arjun Nair', age: 35, emergencyLevel: 3, waitTime: 4, status: 'waiting', priority: 3 },
        { id: 402, name: 'Kavita Joshi', age: 42, emergencyLevel: 2, waitTime: 9, status: 'waiting', priority: 4 },
        { id: 403, name: 'Suresh Menon', age: 60, emergencyLevel: 4, waitTime: 14, status: 'in-progress', priority: 2 }
      ],
      totalPatients: 3,
      avgWaitTime: 9,
      doctorActive: true,
      doctorStatus: 'active'
    },
    {
      id: 5,
      specialization: 'Dermatology',
      doctor: 'Dr. Deepa Patel',
      patients: [
        { id: 501, name: 'Meera Iyer', age: 28, emergencyLevel: 2, waitTime: 2, status: 'waiting', priority: 4 },
        { id: 502, name: 'Rahul Menon', age: 32, emergencyLevel: 1, waitTime: 6, status: 'waiting', priority: 5 }
      ],
      totalPatients: 2,
      avgWaitTime: 4,
      doctorActive: true,
      doctorStatus: 'active'
    }
  ];

  // Mock doctors data
  const mockDoctors = [
    { id: 1, name: 'Dr. Rajesh Kumar', specialization: 'Cardiology', status: 'active', patientsInQueue: 4, avgWaitTime: 10.75, online: true },
    { id: 2, name: 'Dr. Priya Sharma', specialization: 'General Medicine', status: 'active', patientsInQueue: 5, avgWaitTime: 10.4, online: true },
    { id: 3, name: 'Dr. Vikram Singh', specialization: 'Pediatrics', status: 'inactive', patientsInQueue: 4, avgWaitTime: 9, online: false },
    { id: 4, name: 'Dr. Sanjay Gupta', specialization: 'Orthopedics', status: 'active', patientsInQueue: 3, avgWaitTime: 9, online: true },
    { id: 5, name: 'Dr. Deepa Patel', specialization: 'Dermatology', status: 'active', patientsInQueue: 2, avgWaitTime: 4, online: true },
    { id: 6, name: 'Dr. Arjun Reddy', specialization: 'Neurology', status: 'active', patientsInQueue: 0, avgWaitTime: 0, online: true }
  ];

  useEffect(() => {
    fetchQueueData();

    // Socket listeners for real-time updates
    socket.on('queue-updated', (updatedQueue) => {
      setQueues(prevQueues => {
        const newQueues = [...prevQueues];
        const index = newQueues.findIndex(q => q.id === updatedQueue.id);
        if (index !== -1) {
          newQueues[index] = updatedQueue;
        }
        return newQueues;
      });
      toast.info('Queue updated');
    });

    socket.on('doctor-status-changed', (data) => {
      setDoctors(prevDoctors => 
        prevDoctors.map(doc => 
          doc.id === data.doctorId ? { ...doc, status: data.status, online: data.status === 'active' } : doc
        )
      );
      setQueues(prevQueues =>
        prevQueues.map(queue =>
          queue.doctor === data.doctorName ? { ...queue, doctorStatus: data.status, doctorActive: data.status === 'active' } : queue
        )
      );
      toast.info(`Dr. ${data.doctorName} is now ${data.status}`);
    });

    socket.on('alert-doctor-inaction', (data) => {
      setAlertModal(data);
      toast.error(`⚠️ Dr. ${data.doctorName} hasn't started session for ${data.minutes} minutes!`);
    });

    socket.on('doctor-offline-patients', (data) => {
      toast.warning(`Dr. ${data.doctorName} went offline. ${data.patientCount} patients need reassignment.`);
    });

    return () => {
      socket.off('queue-updated');
      socket.off('doctor-status-changed');
      socket.off('alert-doctor-inaction');
      socket.off('doctor-offline-patients');
    };
  }, []);

  const fetchQueueData = () => {
    setQueues(mockQueues);
    setDoctors(mockDoctors);
    setLoading(false);
  };

  const handleReassignPatients = (doctorId, patientCount) => {
    toast.success(`Reassigning ${patientCount} patients to available doctors...`);
    // In real app, this would trigger a reassignment process
  };

  const handleSendAlert = (doctorName) => {
    toast.info(`Alert sent to Dr. ${doctorName}`);
  };

  const handleViewQueueDetails = (queue) => {
    setSelectedQueue(queue);
  };

  const filteredQueues = queues.filter(queue => {
    if (filter === 'active') return queue.doctorActive;
    if (filter === 'inactive') return !queue.doctorActive;
    if (filter === 'high-wait') return queue.avgWaitTime > 15;
    return true;
  });

  const getEmergencyBadge = (level) => {
    if (level >= 4) return 'badge-danger';
    if (level >= 3) return 'badge-warning';
    return 'badge-info';
  };

  const getWaitTimeColor = (time) => {
    if (time > 15) return 'var(--danger)';
    if (time > 10) return 'var(--warning)';
    return 'var(--success)';
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ padding: '0 20px', marginBottom: '30px' }}>
          <h2 style={{ color: 'white', fontSize: '20px' }}>Admin Panel</h2>
        </div>

        <nav>
          <Link to="/admin" style={{ textDecoration: 'none' }}>
            <div className="sidebar-item"
                 style={{ padding: '12px 20px', color: 'var(--gray-400)' }}>
              <i className="fas fa-home" style={{ marginRight: '10px' }}></i>
              Dashboard
            </div>
          </Link>

          <Link to="/admin/queue-monitor" style={{ textDecoration: 'none' }}>
            <div className="sidebar-item active"
                 style={{
                   padding: '12px 20px',
                   color: 'var(--secondary)',
                   background: 'rgba(78, 205, 196, 0.1)',
                   borderLeft: '3px solid var(--secondary)'
                 }}>
              <i className="fas fa-eye" style={{ marginRight: '10px' }}></i>
              Queue Monitor
            </div>
          </Link>

          <Link to="/admin/analytics" style={{ textDecoration: 'none' }}>
            <div className="sidebar-item"
                 style={{ padding: '12px 20px', color: 'var(--gray-400)' }}>
              <i className="fas fa-chart-line" style={{ marginRight: '10px' }}></i>
              Analytics
            </div>
          </Link>

          <Link to="/admin/simulation" style={{ textDecoration: 'none' }}>
            <div className="sidebar-item"
                 style={{ padding: '12px 20px', color: 'var(--gray-400)' }}>
              <i className="fas fa-flask" style={{ marginRight: '10px' }}></i>
              Simulation
            </div>
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2>Queue Monitor</h2>
            <p style={{ color: 'var(--gray-600)' }}>Real-time monitoring of all queues</p>
          </div>
          <div>
            <select
              className="form-input"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{ width: '150px' }}
            >
              <option value="all">All Queues</option>
              <option value="active">Active Doctors</option>
              <option value="inactive">Inactive Doctors</option>
              <option value="high-wait">High Wait Time</option>
            </select>
          </div>
        </div>

        {/* Alert Modal */}
        {alertModal && (
          <div className="alert alert-danger" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <i className="fas fa-exclamation-triangle"></i>
              <strong> Alert:</strong> Dr. {alertModal.doctorName} hasn't started session for {alertModal.minutes} minutes!
            </div>
            <div>
              <button className="btn btn-outline" style={{ marginRight: '10px' }} onClick={() => handleSendAlert(alertModal.doctorName)}>
                Send Reminder
              </button>
              <button className="btn btn-danger" onClick={() => handleReassignPatients(alertModal.doctorId, alertModal.patientCount)}>
                Reassign Patients
              </button>
              <button className="btn btn-outline" style={{ marginLeft: '10px' }} onClick={() => setAlertModal(null)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
          </div>
        )}

        {/* Doctors Status Overview */}
        <div className="stats-grid" style={{ marginBottom: '24px' }}>
          <div className="stat-card">
            <div className="stat-info">
              <h3>Total Doctors</h3>
              <div className="value">{doctors.length}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <h3>Active</h3>
              <div className="value" style={{ color: 'var(--success)' }}>{doctors.filter(d => d.status === 'active').length}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <h3>Inactive</h3>
              <div className="value" style={{ color: 'var(--danger)' }}>{doctors.filter(d => d.status === 'inactive').length}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <h3>Total Patients</h3>
              <div className="value">{queues.reduce((acc, q) => acc + q.totalPatients, 0)}</div>
            </div>
          </div>
        </div>

        {/* Queues Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
          {filteredQueues.map(queue => (
            <div key={queue.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {/* Queue Header */}
              <div style={{
                padding: '15px',
                background: queue.doctorActive ? 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)' : 'var(--gray-400)',
                color: 'white',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <h4 style={{ margin: 0 }}>{queue.specialization}</h4>
                  <p style={{ margin: '5px 0 0 0', opacity: 0.9, fontSize: '14px' }}>{queue.doctor}</p>
                </div>
                <span className={`badge ${queue.doctorActive ? 'badge-success' : 'badge-danger'}`}>
                  {queue.doctorStatus}
                </span>
              </div>

              {/* Queue Stats */}
              <div style={{ padding: '15px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--gray-200)' }}>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Patients</p>
                  <p style={{ fontSize: '20px', fontWeight: 'bold' }}>{queue.totalPatients}</p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Avg Wait</p>
                  <p style={{ fontSize: '20px', fontWeight: 'bold', color: getWaitTimeColor(queue.avgWaitTime) }}>
                    {queue.avgWaitTime} min
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>High Priority</p>
                  <p style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--danger)' }}>
                    {queue.patients.filter(p => p.emergencyLevel >= 4).length}
                  </p>
                </div>
              </div>

              {/* Patients List */}
              <div style={{ padding: '15px' }}>
                <p style={{ fontSize: '14px', fontWeight: '600', marginBottom: '10px' }}>Current Queue</p>
                {queue.patients.slice(0, 3).map(patient => (
                  <div key={patient.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 0',
                    borderBottom: '1px solid var(--gray-200)'
                  }}>
                    <div>
                      <span style={{ fontWeight: '500' }}>{patient.name}</span>
                      <span style={{ fontSize: '12px', color: 'var(--gray-600)', marginLeft: '8px' }}>
                        {patient.age}y
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className={`badge ${getEmergencyBadge(patient.emergencyLevel)}`}>
                        L{patient.emergencyLevel}
                      </span>
                      <span style={{ color: getWaitTimeColor(patient.waitTime), fontSize: '14px' }}>
                        {patient.waitTime} min
                      </span>
                      <span className={`badge ${patient.status === 'in-progress' ? 'badge-info' : 'badge-warning'}`}>
                        {patient.status}
                      </span>
                    </div>
                  </div>
                ))}
                {queue.patients.length > 3 && (
                  <p style={{ textAlign: 'center', marginTop: '10px', fontSize: '12px', color: 'var(--gray-600)' }}>
                    +{queue.patients.length - 3} more patients
                  </p>
                )}
              </div>

              {/* Actions */}
              <div style={{ padding: '15px', borderTop: '1px solid var(--gray-200)', display: 'flex', gap: '10px' }}>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => handleViewQueueDetails(queue)}>
                  View Details
                </button>
                {!queue.doctorActive && queue.totalPatients > 0 && (
                  <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => handleReassignPatients(queue.doctor, queue.totalPatients)}>
                    Reassign Patients
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Queue Details Modal */}
        {selectedQueue && (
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
          }} onClick={() => setSelectedQueue(null)}>
            <div className="card" style={{ maxWidth: '800px', width: '90%', maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
              <h3 style={{ marginBottom: '20px' }}>{selectedQueue.specialization} Queue Details</h3>
              
              <div style={{ marginBottom: '20px', padding: '15px', background: 'var(--gray-100)', borderRadius: 'var(--radius-md)' }}>
                <p><strong>Doctor:</strong> {selectedQueue.doctor}</p>
                <p><strong>Status:</strong> <span className={`badge ${selectedQueue.doctorActive ? 'badge-success' : 'badge-danger'}`}>{selectedQueue.doctorStatus}</span></p>
                <p><strong>Total Patients:</strong> {selectedQueue.totalPatients}</p>
                <p><strong>Average Wait Time:</strong> {selectedQueue.avgWaitTime} min</p>
              </div>

              <table className="queue-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Age</th>
                    <th>Emergency</th>
                    <th>Wait Time</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedQueue.patients.map(patient => (
                    <tr key={patient.id}>
                      <td>{patient.name}</td>
                      <td>{patient.age}</td>
                      <td>
                        <span className={`badge ${getEmergencyBadge(patient.emergencyLevel)}`}>
                          Level {patient.emergencyLevel}
                        </span>
                      </td>
                      <td style={{ color: getWaitTimeColor(patient.waitTime) }}>{patient.waitTime} min</td>
                      <td>
                        <span className={`priority-${patient.priority}`} style={{
                          display: 'inline-block',
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          textAlign: 'center',
                          lineHeight: '30px'
                        }}>
                          {patient.priority}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${patient.status === 'in-progress' ? 'badge-info' : 'badge-warning'}`}>
                          {patient.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button className="btn btn-primary" onClick={() => setSelectedQueue(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QueueMonitor;