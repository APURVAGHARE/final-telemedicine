// Main App 
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import io from 'socket.io-client';

// Import Components
import NotificationBar from './components/NotificationBar';
import ProtectedRoute from './components/ProtectedRoute';

// Import Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Import Patient Pages
import PatientDashboard from './pages/patient/PatientDashboard';
import JoinQueue from './pages/patient/JoinQueue';
import BookAppointment from './pages/patient/BookAppointment';
import ConsultationRoom from './pages/patient/ConsultationRoom';

// Import Doctor Pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import QueueManagement from './pages/doctor/QueueManagement';
import ConsultationControls from './pages/doctor/ConsultationControls';

// Import Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import QueueMonitor from './pages/admin/QueueMonitor';
import Analytics from './pages/admin/Analytics';
import Simulation from './pages/admin/Simulation';

// Create socket connection
const socket = io('http://localhost:5000', {
  autoConnect: false // Don't connect until we need it
});

function App() {
  const [user, setUser] = useState(null);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored user
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        // Validate that user has a role
        if (parsedUser && parsedUser.role) {
          setUser(parsedUser);
          socket.connect(); // Connect socket when user is logged in
        } else {
          // Invalid user data, clear it
          localStorage.removeItem('user');
        }
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);

    // Socket event listeners
    socket.on('notification', (data) => {
      setNotification(data);
      toast(data.message, {
        icon: data.type === 'warning' ? '⚠️' : data.type === 'success' ? '✅' : 'ℹ️',
        duration: 5000
      });
    });

    socket.on('queue-updated', () => {
      toast('Queue has been updated', { icon: '🔄' });
    });

    socket.on('doctor-status-changed', (data) => {
      toast(`${data.doctorName} is now ${data.status}`, { 
        icon: data.status === 'active' ? '🟢' : '🔴' 
      });
    });

    // Cleanup function
    return () => {
      socket.off('notification');
      socket.off('queue-updated');
      socket.off('doctor-status-changed');
      socket.disconnect();
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    socket.disconnect();
    toast.success('Logged out successfully');
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        <NotificationBar 
          notification={notification} 
          onClose={() => setNotification(null)} 
        />
        
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
              borderRadius: '8px',
              padding: '12px',
            },
          }}
        />

        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={
            !user ? <Login setUser={setUser} /> : <Navigate to={`/${user.role}`} />
          } />
          <Route path="/register" element={
            !user ? <Register setUser={setUser} /> : <Navigate to={`/${user.role}`} />
          } />

          {/* Patient Routes */}
          <Route path="/patient" element={
            <ProtectedRoute user={user} role="patient">
              <PatientDashboard user={user} onLogout={handleLogout} socket={socket} />
            </ProtectedRoute>
          } />
          <Route path="/patient/join-queue" element={
            <ProtectedRoute user={user} role="patient">
              <JoinQueue user={user} socket={socket} />
            </ProtectedRoute>
          } />
          <Route path="/patient/book-appointment" element={
            <ProtectedRoute user={user} role="patient">
              <BookAppointment user={user} socket={socket} />
            </ProtectedRoute>
          } />
          <Route path="/patient/consultation/:id" element={
            <ProtectedRoute user={user} role="patient">
              <ConsultationRoom user={user} socket={socket} />
            </ProtectedRoute>
          } />

          {/* Doctor Routes */}
          <Route path="/doctor" element={
            <ProtectedRoute user={user} role="doctor">
              <DoctorDashboard user={user} onLogout={handleLogout} socket={socket} />
            </ProtectedRoute>
          } />
          <Route path="/doctor/queue" element={
            <ProtectedRoute user={user} role="doctor">
              <QueueManagement user={user} socket={socket} />
            </ProtectedRoute>
          } />
          <Route path="/doctor/consultation/:id" element={
            <ProtectedRoute user={user} role="doctor">
              <ConsultationControls user={user} socket={socket} />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute user={user} role="admin">
              <AdminDashboard user={user} onLogout={handleLogout} socket={socket} />
            </ProtectedRoute>
          } />
          <Route path="/admin/queue-monitor" element={
            <ProtectedRoute user={user} role="admin">
              <QueueMonitor user={user} socket={socket} />
            </ProtectedRoute>
          } />
          <Route path="/admin/analytics" element={
            <ProtectedRoute user={user} role="admin">
              <Analytics user={user} socket={socket} />
            </ProtectedRoute>
          } />
          <Route path="/admin/simulation" element={
            <ProtectedRoute user={user} role="admin">
              <Simulation user={user} socket={socket} />
            </ProtectedRoute>
          } />

          {/* Default Redirect */}
          <Route path="/" element={
            <Navigate to={user && user.role ? `/${user.role}` : '/login'} replace />
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;