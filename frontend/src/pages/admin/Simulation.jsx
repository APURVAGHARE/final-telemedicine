// Simulation 
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import { toast } from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Simulation = () => {
  const [params, setParams] = useState({
    patientCount: 100,
    emergencyRate: 30,
    doctorCount: 5,
    consultationTime: 15,
    fairnessEnabled: true,
    algorithm: 'priority'
  });

  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);

  const handleParamChange = (e) => {
    const { name, value, type, checked } = e.target;
    setParams({
      ...params,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleRunSimulation = () => {
    setRunning(true);
    setProgress(0);
    
    // Simulate progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setRunning(false);
          generateResults();
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  const generateResults = () => {
    // Generate mock simulation results
    const fifoResults = {
      avgWaitTime: Math.round(25 + Math.random() * 10),
      maxWaitTime: Math.round(45 + Math.random() * 15),
      fairnessIndex: 0.65 + Math.random() * 0.1,
      throughput: Math.round(params.patientCount * 0.8)
    };

    const optimizedResults = {
      avgWaitTime: Math.round(fifoResults.avgWaitTime * 0.5 + Math.random() * 2),
      maxWaitTime: Math.round(fifoResults.maxWaitTime * 0.5 + Math.random() * 3),
      fairnessIndex: 0.85 + Math.random() * 0.1,
      throughput: Math.round(params.patientCount * 0.95)
    };

    setResults({
      fifo: fifoResults,
      optimized: optimizedResults,
      improvement: {
        waitTime: ((fifoResults.avgWaitTime - optimizedResults.avgWaitTime) / fifoResults.avgWaitTime * 100).toFixed(1),
        fairness: ((optimizedResults.fairnessIndex - fifoResults.fairnessIndex) * 100).toFixed(1),
        throughput: ((optimizedResults.throughput - fifoResults.throughput) / fifoResults.throughput * 100).toFixed(1)
      }
    });

    // Generate comparison chart data
    const labels = Array.from({ length: 10 }, (_, i) => `Run ${i + 1}`);
    setComparisonData({
      labels,
      datasets: [
        {
          label: 'FIFO (Baseline)',
          data: labels.map(() => 20 + Math.random() * 15),
          borderColor: '#FF6B6B',
          backgroundColor: 'rgba(255, 107, 107, 0.1)',
          tension: 0.4
        },
        {
          label: 'Optimized',
          data: labels.map(() => 10 + Math.random() * 8),
          borderColor: '#4ECDC4',
          backgroundColor: 'rgba(78, 205, 196, 0.1)',
          tension: 0.4
        }
      ]
    });

    toast.success('Simulation completed successfully!');
  };

  const handleExportResults = () => {
    const exportData = {
      parameters: params,
      results: results,
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simulation-results-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    toast.success('Results exported successfully');
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'FIFO vs Optimized Performance Comparison'
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.dataset.label}: ${context.raw} min`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Wait Time (minutes)'
        }
      }
    }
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
            <div className="sidebar-item"
                 style={{ padding: '12px 20px', color: 'var(--gray-400)' }}>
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
            <div className="sidebar-item active"
                 style={{
                   padding: '12px 20px',
                   color: 'var(--secondary)',
                   background: 'rgba(78, 205, 196, 0.1)',
                   borderLeft: '3px solid var(--secondary)'
                 }}>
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
            <h2>Queue Simulation Engine</h2>
            <p style={{ color: 'var(--gray-600)' }}>Test and compare queue optimization algorithms</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '20px' }}>
          {/* Parameters Panel */}
          <div className="card">
            <h4 style={{ marginBottom: '20px' }}>Simulation Parameters</h4>

            <div className="form-group">
              <label className="form-label">Number of Patients</label>
              <input
                type="range"
                name="patientCount"
                min="50"
                max="500"
                step="50"
                value={params.patientCount}
                onChange={handleParamChange}
                disabled={running}
                style={{ width: '100%' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
                <span>50</span>
                <span style={{ fontWeight: 'bold' }}>{params.patientCount}</span>
                <span>500</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Emergency Cases Rate (%)</label>
              <input
                type="range"
                name="emergencyRate"
                min="10"
                max="60"
                step="5"
                value={params.emergencyRate}
                onChange={handleParamChange}
                disabled={running}
                style={{ width: '100%' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
                <span>10%</span>
                <span style={{ fontWeight: 'bold' }}>{params.emergencyRate}%</span>
                <span>60%</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Number of Doctors</label>
              <input
                type="range"
                name="doctorCount"
                min="2"
                max="15"
                step="1"
                value={params.doctorCount}
                onChange={handleParamChange}
                disabled={running}
                style={{ width: '100%' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
                <span>2</span>
                <span style={{ fontWeight: 'bold' }}>{params.doctorCount}</span>
                <span>15</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Avg Consultation Time (min)</label>
              <input
                type="range"
                name="consultationTime"
                min="10"
                max="30"
                step="5"
                value={params.consultationTime}
                onChange={handleParamChange}
                disabled={running}
                style={{ width: '100%' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
                <span>10</span>
                <span style={{ fontWeight: 'bold' }}>{params.consultationTime}</span>
                <span>30</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Algorithm</label>
              <select
                name="algorithm"
                className="form-input"
                value={params.algorithm}
                onChange={handleParamChange}
                disabled={running}
              >
                <option value="priority">Priority-based Scheduling</option>
                <option value="fifo">FIFO (Baseline)</option>
                <option value="severity">Severity Only</option>
              </select>
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  name="fairnessEnabled"
                  checked={params.fairnessEnabled}
                  onChange={handleParamChange}
                  disabled={running}
                />
                <span>Enable Fairness Mechanism (Prevent Starvation)</span>
              </label>
            </div>

            {running && (
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span>Running simulation...</span>
                  <span>{progress}%</span>
                </div>
                <div style={{
                  width: '100%',
                  height: '8px',
                  background: 'var(--gray-200)',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${progress}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--secondary) 0%, var(--secondary-light) 100%)',
                    transition: 'width 0.3s ease'
                  }} />
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                className="btn btn-primary"
                onClick={handleRunSimulation}
                disabled={running}
                style={{ flex: 1 }}
              >
                {running ? 'Running...' : 'Run Simulation'}
              </button>
              {results && (
                <button
                  className="btn btn-outline"
                  onClick={handleExportResults}
                  style={{ flex: 1 }}
                >
                  <i className="fas fa-download"></i> Export
                </button>
              )}
            </div>
          </div>

          {/* Results Panel */}
          <div>
            {results ? (
              <>
                {/* Results Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                  {/* FIFO Results */}
                  <div className="card">
                    <h4 style={{ marginBottom: '16px', color: '#FF6B6B' }}>FIFO (Baseline)</h4>
                    <div style={{ marginBottom: '12px' }}>
                      <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Average Wait Time</p>
                      <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{results.fifo.avgWaitTime} min</p>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Maximum Wait Time</p>
                      <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{results.fifo.maxWaitTime} min</p>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Fairness Index</p>
                      <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{(results.fifo.fairnessIndex * 100).toFixed(0)}%</p>
                    </div>
                    <div>
                      <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Throughput</p>
                      <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{results.fifo.throughput} patients</p>
                    </div>
                  </div>

                  {/* Optimized Results */}
                  <div className="card">
                    <h4 style={{ marginBottom: '16px', color: '#4ECDC4' }}>Optimized (Priority-based)</h4>
                    <div style={{ marginBottom: '12px' }}>
                      <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Average Wait Time</p>
                      <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{results.optimized.avgWaitTime} min</p>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Maximum Wait Time</p>
                      <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{results.optimized.maxWaitTime} min</p>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Fairness Index</p>
                      <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{(results.optimized.fairnessIndex * 100).toFixed(0)}%</p>
                    </div>
                    <div>
                      <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Throughput</p>
                      <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{results.optimized.throughput} patients</p>
                    </div>
                  </div>
                </div>

                {/* Improvement Summary */}
                <div className="card" style={{ marginBottom: '20px', background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)', color: 'white' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', textAlign: 'center' }}>
                    <div>
                      <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{results.improvement.waitTime}%</div>
                      <p style={{ opacity: 0.9 }}>Wait Time Reduction</p>
                    </div>
                    <div>
                      <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{results.improvement.fairness}%</div>
                      <p style={{ opacity: 0.9 }}>Fairness Improvement</p>
                    </div>
                    <div>
                      <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{results.improvement.throughput}%</div>
                      <p style={{ opacity: 0.9 }}>Throughput Increase</p>
                    </div>
                  </div>
                </div>

                {/* Comparison Chart */}
                {comparisonData && (
                  <div className="card">
                    <Line 
                      data={comparisonData}
                      options={chartOptions}
                      height={300}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <i className="fas fa-flask" style={{ fontSize: '64px', color: 'var(--gray-400)', marginBottom: '20px' }}></i>
                <h3>No Simulation Results</h3>
                <p style={{ color: 'var(--gray-600)', textAlign: 'center', maxWidth: '300px', marginTop: '10px' }}>
                  Configure parameters and run a simulation to see comparison results
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Simulation;