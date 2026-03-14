// Admin Dashboard - Redesigned with Stunning UI
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const AdminDashboard = ({ user, onLogout, socket }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    totalPatients: 0,
    activeDoctors: 0,
    totalQueues: 0,
    avgWaitTime: 0,
    peakHours: [],
    doctorPerformance: [],
    queueDistribution: []
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('today');

  useEffect(() => {
    fetchStats();

    // Socket listeners for real-time updates
    socket.on('stats-updated', (newStats) => {
      setStats(newStats);
      toast.info('Statistics updated');
    });

    socket.on('alert-doctor-inaction', (data) => {
      toast.error(`⚠️ Dr. ${data.doctorName} hasn't started session for ${data.minutes} minutes!`);
    });

    socket.on('doctor-offline-patients', (data) => {
      toast.warning(`Dr. ${data.doctorName} went offline. ${data.patientCount} patients need reassignment.`);
    });

    return () => {
      socket.off('stats-updated');
      socket.off('alert-doctor-inaction');
      socket.off('doctor-offline-patients');
    };
  }, [timeRange]);

  const fetchStats = () => {
    // Mock data with Indian names
    setStats({
      totalPatients: 1247,
      activeDoctors: 18,
      totalQueues: 5,
      avgWaitTime: 12,
      patientGrowth: 15,
      peakHours: [
        { hour: '9 AM', patients: 45 },
        { hour: '10 AM', patients: 62 },
        { hour: '11 AM', patients: 58 },
        { hour: '12 PM', patients: 41 },
        { hour: '1 PM', patients: 32 },
        { hour: '2 PM', patients: 48 },
        { hour: '3 PM', patients: 55 },
        { hour: '4 PM', patients: 43 },
        { hour: '5 PM', patients: 38 }
      ],
      doctorPerformance: [
        { name: 'Dr. Rajesh Kumar', patients: 24, rating: 4.8, waitTime: 8, image: '👨‍⚕️', specialization: 'Cardiology' },
        { name: 'Dr. Priya Sharma', patients: 21, rating: 4.9, waitTime: 7, image: '👩‍⚕️', specialization: 'General Medicine' },
        { name: 'Dr. Vikram Singh', patients: 18, rating: 4.7, waitTime: 10, image: '👨‍⚕️', specialization: 'Pediatrics' },
        { name: 'Dr. Anjali Desai', patients: 22, rating: 4.8, waitTime: 9, image: '👩‍⚕️', specialization: 'Gynecology' },
        { name: 'Dr. Sanjay Gupta', patients: 16, rating: 4.6, waitTime: 12, image: '👨‍⚕️', specialization: 'Orthopedics' },
        { name: 'Dr. Deepa Patel', patients: 19, rating: 4.7, waitTime: 8, image: '👩‍⚕️', specialization: 'Dermatology' }
      ],
      queueDistribution: [
        { specialization: 'Cardiology', count: 12, color: '#FF6B6B' },
        { specialization: 'General Medicine', count: 18, color: '#4ECDC4' },
        { specialization: 'Pediatrics', count: 8, color: '#FFD166' },
        { specialization: 'Orthopedics', count: 10, color: '#6C5B7B' },
        { specialization: 'Dermatology', count: 6, color: '#A3E4C3' }
      ],
      fifoVsOptimized: {
        fifo: 24,
        optimized: 12
      },
      systemHealth: {
        cpu: 45,
        memory: 62,
        uptime: '99.9%',
        activeSessions: 156
      }
    });
    setLoading(false);
  };

  // Chart configurations
  const peakHoursChart = {
    labels: stats.peakHours.map(p => p.hour),
    datasets: [
      {
        label: 'Patient Inflow',
        data: stats.peakHours.map(p => p.patients),
        borderColor: '#4ECDC4',
        backgroundColor: 'rgba(78, 205, 196, 0.1)',
        borderWidth: 3,
        pointBackgroundColor: '#4ECDC4',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 8,
        tension: 0.4,
        fill: true
      }
    ]
  };

  const queueDistributionChart = {
    labels: stats.queueDistribution.map(q => q.specialization),
    datasets: [
      {
        data: stats.queueDistribution.map(q => q.count),
        backgroundColor: stats.queueDistribution.map(q => q.color),
        borderColor: '#fff',
        borderWidth: 2,
        hoverOffset: 10
      }
    ]
  };

  const comparisonChart = {
    labels: ['Baseline (FIFO)', 'Optimized'],
    datasets: [
      {
        label: 'Average Wait Time (min)',
        data: [stats.fifoVsOptimized?.fifo || 24, stats.fifoVsOptimized?.optimized || 12],
        backgroundColor: ['#FF6B6B', '#4ECDC4'],
        borderRadius: 8,
        barPercentage: 0.6
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        titleFont: { size: 14, weight: 600 },
        bodyFont: { size: 13 },
        padding: 12,
        cornerRadius: 8
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0,0,0,0.05)' },
        title: {
          display: true,
          text: 'Number of Patients',
          font: { size: 11, weight: 500 }
        }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 15,
          usePointStyle: true,
          font: { size: 11 }
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.raw / total) * 100).toFixed(1);
            return `${context.label}: ${context.raw} patients (${percentage}%)`;
          }
        }
      }
    }
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.raw} min`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0,0,0,0.05)' },
        title: {
          display: true,
          text: 'Wait Time (minutes)',
          font: { size: 11, weight: 500 }
        }
      }
    }
  };

  // Loading skeleton
  if (loading) {
    return (
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ 
              flex: 1, 
              height: '120px', 
              background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.5s infinite',
              borderRadius: '12px'
            }} />
          ))}
        </div>
        <style>{`
          @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      padding: '20px'
    }}>
      {/* Main Container */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '30px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        backdropFilter: 'blur(10px)',
        overflow: 'hidden'
      }}>
        {/* Header with Gradient */}
        <div style={{
          background: 'linear-gradient(135deg, #2E3B4E 0%, #1A2533 100%)',
          padding: '30px 40px',
          color: 'white'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '8px' }}>
                Admin Dashboard 👑
              </h1>
              <p style={{ opacity: 0.9, fontSize: '16px' }}>
                Welcome back, {user?.name || 'Admin'} • System Overview
              </p>
            </div>
            <div style={{ display: 'flex', gap: '15px' }}>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                style={{
                  padding: '12px 20px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="today" style={{ color: '#333' }}>Today</option>
                <option value="week" style={{ color: '#333' }}>This Week</option>
                <option value="month" style={{ color: '#333' }}>This Month</option>
              </select>
              <button
                onClick={fetchStats}
                style={{
                  padding: '12px 20px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
              >
                <i className="fas fa-sync-alt"></i> Refresh
              </button>
            </div>
          </div>

          {/* Quick Stats Row */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(4, 1fr)', 
            gap: '20px',
            marginTop: '30px'
          }}>
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '12px' }}>
              <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '5px' }}>System Uptime</div>
              <div style={{ fontSize: '20px', fontWeight: 600 }}>{stats.systemHealth?.uptime || '99.9%'}</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '12px' }}>
              <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '5px' }}>Active Sessions</div>
              <div style={{ fontSize: '20px', fontWeight: 600 }}>{stats.systemHealth?.activeSessions || 156}</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '12px' }}>
              <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '5px' }}>CPU Usage</div>
              <div style={{ fontSize: '20px', fontWeight: 600 }}>{stats.systemHealth?.cpu || 45}%</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '12px' }}>
              <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '5px' }}>Memory Usage</div>
              <div style={{ fontSize: '20px', fontWeight: 600 }}>{stats.systemHealth?.memory || 62}%</div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ padding: '30px' }}>
          {/* Stats Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
            marginBottom: '30px'
          }}>
            {/* Total Patients Card */}
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '20px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <i className="fas fa-users" style={{ fontSize: '24px', opacity: 0.9 }}></i>
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '5px 10px', borderRadius: '20px', fontSize: '12px' }}>
                  ↑ {stats.patientGrowth}%
                </span>
              </div>
              <h3 style={{ fontSize: '14px', fontWeight: 400, marginBottom: '8px', opacity: 0.9 }}>Total Patients</h3>
              <div style={{ fontSize: '36px', fontWeight: 700, marginBottom: '5px' }}>
                {stats.totalPatients}
              </div>
              <div style={{ fontSize: '13px', opacity: 0.8 }}>
                +124 this month
              </div>
            </div>

            {/* Active Doctors Card */}
            <div style={{
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              borderRadius: '20px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(240, 147, 251, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <i className="fas fa-user-md" style={{ fontSize: '24px', opacity: 0.9 }}></i>
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '5px 10px', borderRadius: '20px', fontSize: '12px' }}>
                  +3 today
                </span>
              </div>
              <h3 style={{ fontSize: '14px', fontWeight: 400, marginBottom: '8px', opacity: 0.9 }}>Active Doctors</h3>
              <div style={{ fontSize: '36px', fontWeight: 700, marginBottom: '5px' }}>
                {stats.activeDoctors}
              </div>
              <div style={{ fontSize: '13px', opacity: 0.8 }}>
                2 on leave • 1 in meeting
              </div>
            </div>

            {/* Active Queues Card */}
            <div style={{
              background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
              borderRadius: '20px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(67, 233, 123, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <i className="fas fa-list" style={{ fontSize: '24px', opacity: 0.9 }}></i>
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '5px 10px', borderRadius: '20px', fontSize: '12px' }}>
                  {stats.queueDistribution.reduce((a, b) => a + b.count, 0)} patients
                </span>
              </div>
              <h3 style={{ fontSize: '14px', fontWeight: 400, marginBottom: '8px', opacity: 0.9 }}>Active Queues</h3>
              <div style={{ fontSize: '36px', fontWeight: 700, marginBottom: '5px' }}>
                {stats.totalQueues}
              </div>
              <div style={{ fontSize: '13px', opacity: 0.8 }}>
                3 high priority • 2 normal
              </div>
            </div>

            {/* Avg Wait Time Card */}
            <div style={{
              background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
              borderRadius: '20px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(250, 112, 154, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <i className="fas fa-clock" style={{ fontSize: '24px', opacity: 0.9 }}></i>
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '5px 10px', borderRadius: '20px', fontSize: '12px' }}>
                  ↓ 50%
                </span>
              </div>
              <h3 style={{ fontSize: '14px', fontWeight: 400, marginBottom: '8px', opacity: 0.9 }}>Avg Wait Time</h3>
              <div style={{ fontSize: '36px', fontWeight: 700, marginBottom: '5px' }}>
                {stats.avgWaitTime} <span style={{ fontSize: '16px' }}>min</span>
              </div>
              <div style={{ fontSize: '13px', opacity: 0.8 }}>
                vs 24 min baseline
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
            {/* Peak Hours Chart */}
            <div style={{
              background: 'white',
              borderRadius: '20px',
              padding: '20px',
              boxShadow: '0 5px 20px rgba(0,0,0,0.05)'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', color: '#2E3B4E' }}>
                Patient Inflow - Peak Hours 📈
              </h3>
              <div style={{ height: '250px' }}>
                <Line data={peakHoursChart} options={lineChartOptions} />
              </div>
            </div>

            {/* Queue Distribution */}
            <div style={{
              background: 'white',
              borderRadius: '20px',
              padding: '20px',
              boxShadow: '0 5px 20px rgba(0,0,0,0.05)'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', color: '#2E3B4E' }}>
                Queue by Specialization 🏥
              </h3>
              <div style={{ height: '250px', display: 'flex', justifyContent: 'center' }}>
                <Doughnut data={queueDistributionChart} options={pieChartOptions} />
              </div>
            </div>
          </div>

          {/* FIFO vs Optimized Comparison */}
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '20px',
            marginBottom: '30px',
            boxShadow: '0 5px 20px rgba(0,0,0,0.05)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', color: '#2E3B4E' }}>
              Baseline (FIFO) vs Optimized Queue ⚡
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', alignItems: 'center' }}>
              <div style={{ height: '200px' }}>
                <Bar data={comparisonChart} options={barChartOptions} />
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  fontSize: '48px', 
                  fontWeight: 'bold', 
                  color: '#4ECDC4',
                  marginBottom: '10px'
                }}>
                  50%
                </div>
                <p style={{ color: '#7F8C8D', fontSize: '16px', marginBottom: '20px' }}>
                  Reduction in Wait Time
                </p>
                <div style={{ 
                  display: 'inline-block',
                  background: '#4ECDC4',
                  color: 'white',
                  padding: '8px 20px',
                  borderRadius: '25px',
                  fontSize: '14px',
                  fontWeight: 500
                }}>
                  🎯 Target Achieved
                </div>
              </div>
            </div>
          </div>

          {/* Doctor Performance Table */}
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '20px',
            boxShadow: '0 5px 20px rgba(0,0,0,0.05)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', color: '#2E3B4E' }}>
              Doctor Performance Leaderboard 🏆
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #f0f0f0' }}>
                    <th style={{ padding: '15px', textAlign: 'left', color: '#7F8C8D', fontWeight: 600 }}>Rank</th>
                    <th style={{ padding: '15px', textAlign: 'left', color: '#7F8C8D', fontWeight: 600 }}>Doctor</th>
                    <th style={{ padding: '15px', textAlign: 'left', color: '#7F8C8D', fontWeight: 600 }}>Specialization</th>
                    <th style={{ padding: '15px', textAlign: 'center', color: '#7F8C8D', fontWeight: 600 }}>Patients</th>
                    <th style={{ padding: '15px', textAlign: 'center', color: '#7F8C8D', fontWeight: 600 }}>Avg Wait</th>
                    <th style={{ padding: '15px', textAlign: 'center', color: '#7F8C8D', fontWeight: 600 }}>Rating</th>
                    <th style={{ padding: '15px', textAlign: 'center', color: '#7F8C8D', fontWeight: 600 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.doctorPerformance.sort((a, b) => b.patients - a.patients).map((doctor, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid #f0f0f0', transition: 'all 0.3s' }}>
                      <td style={{ padding: '15px', fontWeight: 600 }}>
                        {index === 0 && '🥇'}
                        {index === 1 && '🥈'}
                        {index === 2 && '🥉'}
                        {index > 2 && `#${index + 1}`}
                      </td>
                      <td style={{ padding: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '24px' }}>{doctor.image}</span>
                          <span style={{ fontWeight: 500 }}>{doctor.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '15px', color: '#7F8C8D' }}>{doctor.specialization}</td>
                      <td style={{ padding: '15px', textAlign: 'center', fontWeight: 600 }}>{doctor.patients}</td>
                      <td style={{ padding: '15px', textAlign: 'center' }}>{doctor.waitTime} min</td>
                      <td style={{ padding: '15px', textAlign: 'center' }}>
                        <span style={{ color: '#FFD166' }}>
                          {'★'.repeat(Math.floor(doctor.rating))}
                          {doctor.rating % 1 >= 0.5 ? '½' : ''}
                        </span>
                        <span style={{ marginLeft: '5px', color: '#7F8C8D', fontSize: '12px' }}>
                          ({doctor.rating})
                        </span>
                      </td>
                      <td style={{ padding: '15px', textAlign: 'center' }}>
                        <span style={{
                          background: '#A3E4C3',
                          color: '#2E7D5E',
                          padding: '5px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: 500
                        }}>
                          ● Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Quick Actions */}
            <div style={{ 
              display: 'flex', 
              gap: '15px', 
              marginTop: '20px',
              paddingTop: '20px',
              borderTop: '1px solid #f0f0f0'
            }}>
              <button
                onClick={() => navigate('/admin/queue-monitor')}
                style={{
                  padding: '12px 25px',
                  background: '#2E3B4E',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <i className="fas fa-eye"></i> View Queue Monitor
              </button>
              <button
                onClick={() => navigate('/admin/analytics')}
                style={{
                  padding: '12px 25px',
                  background: '#4ECDC4',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <i className="fas fa-chart-line"></i> View Analytics
              </button>
              <button
                onClick={() => navigate('/admin/simulation')}
                style={{
                  padding: '12px 25px',
                  background: '#6C5B7B',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <i className="fas fa-flask"></i> Run Simulation
              </button>
              <button
                onClick={onLogout}
                style={{
                  padding: '12px 25px',
                  background: '#FF6B6B',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  marginLeft: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;