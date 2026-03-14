// Login Page 
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const Login = ({ setUser }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Demo credentials for quick login
  const demoCredentials = [
    { role: 'patient', email: 'rahul.sharma@email.com', password: 'password123', name: 'Rahul Sharma' },
    { role: 'doctor', email: 'dr.rajesh.kumar@hospital.com', password: 'password123', name: 'Dr. Rajesh Kumar' },
    { role: 'admin', email: 'admin@telemedicine.com', password: 'password123', name: 'Admin User' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Function to extract name from email
  const extractNameFromEmail = (email) => {
    // Get the part before @
    const emailPrefix = email.split('@')[0];
    
    // Remove numbers and special characters, keep only letters and dots
    const cleanPrefix = emailPrefix.replace(/[^a-zA-Z.]/g, '');
    
    if (cleanPrefix.includes('.')) {
      // Convert "john.doe" to "John Doe"
      return cleanPrefix.split('.')
        .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join(' ');
    } else {
      // Convert "john" to "John"
      return cleanPrefix.charAt(0).toUpperCase() + cleanPrefix.slice(1).toLowerCase();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check if user exists in localStorage (from previous registration)
      let existingUser = null;
      const storedUser = localStorage.getItem('user');
      
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        // Check if email matches
        if (parsedUser.email === formData.email) {
          existingUser = parsedUser;
        }
      }
      
      if (existingUser) {
        // User found from previous registration - use their real name
        localStorage.setItem('user', JSON.stringify(existingUser));
        setUser(existingUser);
        toast.success(`Welcome back, ${existingUser.name}!`);
        navigate(`/${existingUser.role}`);
      } else {
        // New user - extract name from email
        let name = extractNameFromEmail(formData.email);
        
        // Determine role based on email
        let role = 'patient';
        if (formData.email.toLowerCase().includes('doctor') || formData.email.toLowerCase().includes('dr.')) {
          role = 'doctor';
          // Add Dr. prefix for doctors if not already there
          if (!name.startsWith('Dr.')) {
            name = `Dr. ${name}`;
          }
        } else if (formData.email.toLowerCase().includes('admin')) {
          role = 'admin';
        }
        
        const user = {
          id: Date.now(),
          name: name,
          email: formData.email,
          role: role
        };

        localStorage.setItem('user', JSON.stringify(user));
        setUser(user);
        toast.success(`Welcome back, ${name}!`);
        navigate(`/${user.role}`);
      }
    } catch (error) {
      toast.error('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = (role) => {
    const demo = demoCredentials.find(d => d.role === role);
    setFormData({
      ...formData,
      email: demo.email,
      password: demo.password
    });
  };

  return (
    <div className="container" style={{ 
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="card" style={{ maxWidth: '450px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ 
            fontSize: '32px',
            color: 'var(--primary)',
            marginBottom: '8px'
          }}>
            TeleMed Queue
          </h1>
          <p style={{ color: 'var(--gray-600)' }}>
            Welcome back! Please login to your account
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                className="form-input"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                style={{ paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--gray-500)'
                }}
              >
                <i className={`fas fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
              </button>
            </div>
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
              />
              <span style={{ fontSize: '14px', color: 'var(--gray-600)' }}>Remember me</span>
            </label>
            <Link to="/forgot-password" style={{ 
              fontSize: '14px', 
              color: 'var(--secondary)',
              textDecoration: 'none'
            }}>
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginBottom: '20px' }}
            disabled={loading}
          >
            {loading ? <i className="fas fa-spinner fa-spin"></i> : 'Login'}
          </button>

          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <span style={{ color: 'var(--gray-600)' }}>Don't have an account? </span>
            <Link to="/register" style={{ color: 'var(--secondary)', textDecoration: 'none' }}>
              Sign up
            </Link>
          </div>

          <div style={{ 
            borderTop: '1px solid var(--gray-300)',
            paddingTop: '20px',
            marginTop: '20px'
          }}>
            <p style={{ 
              fontSize: '14px', 
              color: 'var(--gray-600)',
              textAlign: 'center',
              marginBottom: '12px'
            }}>
              Demo Login (Click to fill)
            </p>
            <div style={{ 
              display: 'flex',
              gap: '10px',
              justifyContent: 'center',
              flexWrap: 'wrap'
            }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '8px 16px', fontSize: '12px' }}
                onClick={() => fillDemoCredentials('patient')}
              >
                👤 Patient
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '8px 16px', fontSize: '12px' }}
                onClick={() => fillDemoCredentials('doctor')}
              >
                👨‍⚕️ Doctor
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '8px 16px', fontSize: '12px' }}
                onClick={() => fillDemoCredentials('admin')}
              >
                👑 Admin
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;