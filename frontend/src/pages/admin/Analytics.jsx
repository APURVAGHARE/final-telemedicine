import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
import { format, subDays, subHours } from 'date-fns';

// Register ChartJS components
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

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('week');
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Mock analytics data with Indian names
  const mockData = {
    waitTimeTrend: {
      labels: timeRange === 'day' 
        ? Array.from({ length: 24 }, (_, i) => `${i}:00`)
        : Array.from({ length: 7 }, (_, i) => format(subDays(new Date(), 6 - i), 'EEE, dd MMM')),
      fifo: timeRange === 'day'
        ? [18, 22, 25, 28, 32, 35, 38, 42, 45, 48, 52, 55, 58, 60, 62, 65, 68, 70, 72, 68, 62, 55, 48, 42]
        : [28, 32, 30, 35, 33, 38, 36],
      optimized: timeRange === 'day'
        ? [9, 11, 12, 14, 16, 18, 19, 21, 22, 24, 26, 28, 29, 30, 31, 32, 34, 35, 36, 34, 31, 28, 24, 21]
        : [14, 16, 15, 18, 17, 19, 18]
    },
    priorityDistribution: {
      labels: ['Critical (L5)', 'High (L4)', 'Medium (L3)', 'Low (L2)', 'Routine (L1)'],
      data: [8, 15, 24, 18, 12],
      colors: ['#FF6B6B', '#FF8A6B', '#FFD166', '#A3E4C3', '#6C5B7B']
    },
    doctorPerformance: [
      { name: 'Dr. Rajesh Kumar', patients: 124, avgTime: 12, satisfaction: 4.8, image: '👨‍⚕️' },
      { name: 'Dr. Priya Sharma', patients: 118, avgTime: 11, satisfaction: 4.9, image: '👩‍⚕️' },
      { name: 'Dr. Vikram Singh', patients: 98, avgTime: 14, satisfaction: 4.7, image: '👨‍⚕️' },
      { name: 'Dr. Anjali Desai', patients: 112, avgTime: 13, satisfaction: 4.8, image: '👩‍⚕️' },
      { name: 'Dr. Sanjay Gupta', patients: 86, avgTime: 15, satisfaction: 4.6, image: '👨‍⚕️' },
      { name: 'Dr. Deepa Patel', patients: 72, avgTime: 10, satisfaction: 4.9, image: '👩‍⚕️' }
    ],
    hourlyInflow: {
      labels: ['9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM', '8 PM'],
      patients: [18, 24, 28, 32, 35, 30, 28, 32, 38, 35, 28, 22]
    },
    comparisonMetrics: {
      baselineAvgWait: 24,
      optimizedAvgWait: 12,
      baselineMaxWait: 45,
      optimizedMaxWait: 22,
      baselineFairness: 0.65,
      optimizedFairness: 0.92,
      totalPatientsAnalyzed: 1250,
      doctorUtilization: 78,
      patientSatisfaction: 4.6
    },
    weeklyComparison: [
      { day: 'Mon', fifo: 28, optimized: 14 },
      { day: 'Tue', fifo: 32, optimized: 16 },
      { day: 'Wed', fifo: 30, optimized: 15 },
      { day: 'Thu', fifo: 35, optimized: 18 },
      { day: 'Fri', fifo: 33, optimized: 17 },
      { day: 'Sat', fifo: 38, optimized: 19 },
      { day: 'Sun', fifo: 36, optimized: 18 }
    ]
  };

  useEffect(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setComparisonData(mockData);
      setLoading(false);
    }, 1000);
  }, [timeRange]);

  // Chart configurations
  const waitTimeChartData = {
    labels: mockData.waitTimeTrend?.labels || [],
    datasets: [
      {
        label: 'Baseline (FIFO)',
        data: mockData.waitTimeTrend?.fifo || [],
        borderColor: '#FF6B6B',
        backgroundColor: 'rgba(255, 107, 107, 0.1)',
        borderWidth: 3,
        pointBackgroundColor: '#FF6B6B',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 8,
        tension: 0.4,
        fill: false
      },
      {
        label: 'Optimized (Priority)',
        data: mockData.waitTimeTrend?.optimized || [],
        borderColor: '#4ECDC4',
        backgroundColor: 'rgba(78, 205, 196, 0.1)',
        borderWidth: 3,
        pointBackgroundColor: '#4ECDC4',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 8,
        tension: 0.4,
        fill: false
      }
    ]
  };

  const priorityChartData = {
    labels: mockData.priorityDistribution?.labels || [],
    datasets: [
      {
        data: mockData.priorityDistribution?.data || [],
        backgroundColor: mockData.priorityDistribution?.colors || [],
        borderColor: '#fff',
        borderWidth: 2,
        hoverOffset: 10
      }
    ]
  };

  const hourlyChartData = {
    labels: mockData.hourlyInflow?.labels || [],
    datasets: [
      {
        label: 'Patient Inflow',
        data: mockData.hourlyInflow?.patients || [],
        backgroundColor: 'rgba(78, 205, 196, 0.8)',
        borderRadius: 8,
        barPercentage: 0.7,
        categoryPercentage: 0.8
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { size: 12, weight: 500 }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        titleFont: { size: 14, weight: 600 },
        bodyFont: { size: 13 },
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context) => `${context.dataset.label}: ${context.raw} min`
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
          font: { size: 12, weight: 500 }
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

  const getImprovementPercentage = (baseline, optimized) => {
    return ((baseline - optimized) / baseline * 100).toFixed(1);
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
                Analytics Dashboard 📊
              </h1>
              <p style={{ opacity: 0.9, fontSize: '16px' }}>
                Real-time insights and performance metrics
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
                <option value="day" style={{ color: '#333' }}>Last 24 Hours</option>
                <option value="week" style={{ color: '#333' }}>Last 7 Days</option>
                <option value="month" style={{ color: '#333' }}>Last 30 Days</option>
                <option value="quarter" style={{ color: '#333' }}>Last 90 Days</option>
              </select>
              <button
                onClick={() => window.location.reload()}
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

          {/* Tab Navigation */}
          <div style={{ display: 'flex', gap: '30px', marginTop: '30px' }}>
            {['overview', 'comparison', 'doctors', 'trends'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '10px 0',
                  background: 'none',
                  border: 'none',
                  color: activeTab === tab ? 'white' : 'rgba(255,255,255,0.6)',
                  fontSize: '16px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  borderBottom: activeTab === tab ? '3px solid #4ECDC4' : '3px solid transparent',
                  transition: 'all 0.3s'
                }}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div style={{ padding: '30px' }}>
          {/* Key Metrics Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
            marginBottom: '30px'
          }}>
            {/* Avg Wait Time Card */}
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '20px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <i className="fas fa-clock" style={{ fontSize: '24px', opacity: 0.9 }}></i>
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '5px 10px', borderRadius: '20px', fontSize: '12px' }}>
                  -{getImprovementPercentage(mockData.comparisonMetrics.baselineAvgWait, mockData.comparisonMetrics.optimizedAvgWait)}%
                </span>
              </div>
              <h3 style={{ fontSize: '14px', fontWeight: 400, marginBottom: '8px', opacity: 0.9 }}>Average Wait Time</h3>
              <div style={{ fontSize: '36px', fontWeight: 700, marginBottom: '5px' }}>
                {mockData.comparisonMetrics.optimizedAvgWait} <span style={{ fontSize: '16px' }}>min</span>
              </div>
              <div style={{ fontSize: '13px', opacity: 0.8 }}>
                vs {mockData.comparisonMetrics.baselineAvgWait} min baseline
              </div>
            </div>

            {/* Max Wait Time Card */}
            <div style={{
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              borderRadius: '20px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(240, 147, 251, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <i className="fas fa-hourglass-half" style={{ fontSize: '24px', opacity: 0.9 }}></i>
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '5px 10px', borderRadius: '20px', fontSize: '12px' }}>
                  -{getImprovementPercentage(mockData.comparisonMetrics.baselineMaxWait, mockData.comparisonMetrics.optimizedMaxWait)}%
                </span>
              </div>
              <h3 style={{ fontSize: '14px', fontWeight: 400, marginBottom: '8px', opacity: 0.9 }}>Maximum Wait Time</h3>
              <div style={{ fontSize: '36px', fontWeight: 700, marginBottom: '5px' }}>
                {mockData.comparisonMetrics.optimizedMaxWait} <span style={{ fontSize: '16px' }}>min</span>
              </div>
              <div style={{ fontSize: '13px', opacity: 0.8 }}>
                vs {mockData.comparisonMetrics.baselineMaxWait} min baseline
              </div>
            </div>

            {/* Fairness Index Card */}
            <div style={{
              background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
              borderRadius: '20px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(67, 233, 123, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <i className="fas fa-balance-scale" style={{ fontSize: '24px', opacity: 0.9 }}></i>
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '5px 10px', borderRadius: '20px', fontSize: '12px' }}>
                  +42%
                </span>
              </div>
              <h3 style={{ fontSize: '14px', fontWeight: 400, marginBottom: '8px', opacity: 0.9 }}>Fairness Index</h3>
              <div style={{ fontSize: '36px', fontWeight: 700, marginBottom: '5px' }}>
                {(mockData.comparisonMetrics.optimizedFairness * 100).toFixed(0)}<span style={{ fontSize: '16px' }}>%</span>
              </div>
              <div style={{ fontSize: '13px', opacity: 0.8 }}>
                vs {(mockData.comparisonMetrics.baselineFairness * 100).toFixed(0)}% baseline
              </div>
            </div>

            {/* Patients Served Card */}
            <div style={{
              background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
              borderRadius: '20px',
              padding: '25px',
              color: 'white',
              boxShadow: '0 10px 30px rgba(250, 112, 154, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <i className="fas fa-users" style={{ fontSize: '24px', opacity: 0.9 }}></i>
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '5px 10px', borderRadius: '20px', fontSize: '12px' }}>
                  +15%
                </span>
              </div>
              <h3 style={{ fontSize: '14px', fontWeight: 400, marginBottom: '8px', opacity: 0.9 }}>Patients Served</h3>
              <div style={{ fontSize: '36px', fontWeight: 700, marginBottom: '5px' }}>
                {mockData.comparisonMetrics.totalPatientsAnalyzed}
              </div>
              <div style={{ fontSize: '13px', opacity: 0.8 }}>
                This month
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '30px' }}>
            {/* Wait Time Trend Chart */}
            <div style={{
              background: 'white',
              borderRadius: '20px',
              padding: '20px',
              boxShadow: '0 5px 20px rgba(0,0,0,0.05)'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', color: '#2E3B4E' }}>
                Wait Time Comparison
              </h3>
              <div style={{ height: '300px' }}>
                <Line data={waitTimeChartData} options={lineChartOptions} />
              </div>
            </div>

            {/* Priority Distribution */}
            <div style={{
              background: 'white',
              borderRadius: '20px',
              padding: '20px',
              boxShadow: '0 5px 20px rgba(0,0,0,0.05)'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', color: '#2E3B4E' }}>
                Priority Distribution
              </h3>
              <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
                <Doughnut data={priorityChartData} options={pieChartOptions} />
              </div>
            </div>
          </div>

          {/* Second Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
            {/* Hourly Inflow */}
            <div style={{
              background: 'white',
              borderRadius: '20px',
              padding: '20px',
              boxShadow: '0 5px 20px rgba(0,0,0,0.05)'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', color: '#2E3B4E' }}>
                Peak Hours - Patient Inflow
              </h3>
              <div style={{ height: '250px' }}>
                <Bar data={hourlyChartData} options={{
                  ...lineChartOptions,
                  scales: {
                    y: {
                      beginAtZero: true,
                      grid: { color: 'rgba(0,0,0,0.05)' },
                      title: { display: true, text: 'Number of Patients' }
                    }
                  }
                }} />
              </div>
            </div>

            {/* Quick Stats */}
            <div style={{
              background: 'linear-gradient(135deg, #2E3B4E 0%, #1A2533 100%)',
              borderRadius: '20px',
              padding: '20px',
              color: 'white'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>Performance Summary</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '12px' }}>
                  <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '5px' }}>Doctor Utilization</div>
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>{mockData.comparisonMetrics.doctorUtilization}%</div>
                  <div style={{ fontSize: '11px', opacity: 0.6 }}>↑ 12% from last month</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '12px' }}>
                  <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '5px' }}>Patient Satisfaction</div>
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>{mockData.comparisonMetrics.patientSatisfaction}/5</div>
                  <div style={{ fontSize: '11px', opacity: 0.6 }}>★ 4.6 average rating</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '12px' }}>
                  <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '5px' }}>Emergency Cases</div>
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>156</div>
                  <div style={{ fontSize: '11px', opacity: 0.6 }}>23% of total</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '12px' }}>
                  <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '5px' }}>Avg Response Time</div>
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>4.2 min</div>
                  <div style={{ fontSize: '11px', opacity: 0.6 }}>↓ 1.8 min improvement</div>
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
                    <th style={{ padding: '15px', textAlign: 'center', color: '#7F8C8D', fontWeight: 600 }}>Patients</th>
                    <th style={{ padding: '15px', textAlign: 'center', color: '#7F8C8D', fontWeight: 600 }}>Avg Time</th>
                    <th style={{ padding: '15px', textAlign: 'center', color: '#7F8C8D', fontWeight: 600 }}>Satisfaction</th>
                    <th style={{ padding: '15px', textAlign: 'center', color: '#7F8C8D', fontWeight: 600 }}>Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {mockData.doctorPerformance.sort((a, b) => b.patients - a.patients).map((doctor, index) => (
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
                      <td style={{ padding: '15px', textAlign: 'center', fontWeight: 600 }}>{doctor.patients}</td>
                      <td style={{ padding: '15px', textAlign: 'center' }}>{doctor.avgTime} min</td>
                      <td style={{ padding: '15px', textAlign: 'center' }}>
                        <span style={{ color: '#FFD166' }}>
                          {'★'.repeat(Math.floor(doctor.satisfaction))}
                          {doctor.satisfaction % 1 >= 0.5 ? '½' : ''}
                        </span>
                        <span style={{ marginLeft: '5px', color: '#7F8C8D' }}>({doctor.satisfaction})</span>
                      </td>
                      <td style={{ padding: '15px', textAlign: 'center' }}>
                        <div style={{
                          width: '100px',
                          height: '8px',
                          background: '#f0f0f0',
                          borderRadius: '4px',
                          margin: '0 auto',
                          overflow: 'hidden'
                        }}>
                          <div style={{
                            width: `${(doctor.patients / 150) * 100}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #4ECDC4 0%, #2E9E95 100%)'
                          }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;