import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const Register = ({ setUser }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // Account Info
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'patient',
    
    // Personal Info
    age: '',
    gender: '',
    phone: '',
    address: '',
    
    // Doctor specific
    specialization: '',
    experience: '',
    licenseNumber: '',
    
    // Terms
    agreeTerms: false
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.name || !formData.email || !formData.password) {
        toast.error('Please fill all required fields');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
      if (formData.password.length < 6) {
        toast.error('Password must be at least 6 characters');
        return;
      }
    }
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const user = {
        id: Date.now(),
        name: formData.name,
        email: formData.email,
        role: formData.role
      };

      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      toast.success('Registration successful!');
      navigate(`/${user.role}`);
    } catch (error) {
      toast.error('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const indianNames = [
    'Rahul Sharma', 'Priya Patel', 'Amit Kumar', 'Sunita Reddy',
    'Vikram Singh', 'Neha Gupta', 'Rajesh Verma', 'Anjali Desai',
    'Arjun Nair', 'Kavita Joshi', 'Deepak Malhotra', 'Meera Iyer'
  ];

  const fillRandomName = () => {
    const randomName = indianNames[Math.floor(Math.random() * indianNames.length)];
    setFormData({ ...formData, name: randomName });
  };

  return (
    <div className="container" style={{ 
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="card" style={{ maxWidth: '600px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ 
            fontSize: '32px',
            color: 'var(--primary)',
            marginBottom: '8px'
          }}>
            Create Account
          </h1>
          <p style={{ color: 'var(--gray-600)' }}>
            Join TeleMed Queue today
          </p>
        </div>

        {/* Progress Steps */}
        <div style={{ 
          display: 'flex',
          justifyContent: 'center',
          gap: '40px',
          marginBottom: '30px',
          position: 'relative'
        }}>
          {[1, 2, 3].map((s) => (
            <div key={s} style={{ textAlign: 'center' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: s <= step ? 'var(--secondary)' : 'var(--gray-300)',
                color: s <= step ? 'white' : 'var(--gray-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                marginBottom: '8px',
                transition: 'all 0.3s ease'
              }}>
                {s}
              </div>
              <span style={{ 
                fontSize: '12px',
                color: s <= step ? 'var(--secondary)' : 'var(--gray-600)'
              }}>
                {s === 1 ? 'Account' : s === 2 ? 'Personal' : 'Review'}
              </span>
            </div>
          ))}
        </div>

        <form onSubmit={step === 3 ? handleSubmit : (e) => e.preventDefault()}>
          {/* Step 1: Account Information */}
          {step === 1 && (
            <div className="fade-in">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="text"
                    name="name"
                    className="form-input"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={fillRandomName}
                    title="Generate random Indian name"
                  >
                    <i className="fas fa-random"></i>
                  </button>
                </div>
              </div>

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
                <input
                  type="password"
                  name="password"
                  className="form-input"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="form-input"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">I am a</label>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="radio"
                      name="role"
                      value="patient"
                      checked={formData.role === 'patient'}
                      onChange={handleChange}
                    />
                    <span>Patient</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="radio"
                      name="role"
                      value="doctor"
                      checked={formData.role === 'doctor'}
                      onChange={handleChange}
                    />
                    <span>Doctor</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Personal Information */}
          {step === 2 && (
            <div className="fade-in">
              <div className="form-group">
                <label className="form-label">Age</label>
                <input
                  type="number"
                  name="age"
                  className="form-input"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="Enter your age"
                  min="1"
                  max="120"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Gender</label>
                <select
                  name="gender"
                  className="form-input"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-input"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Address</label>
                <textarea
                  name="address"
                  className="form-input"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your address"
                  rows="3"
                  required
                ></textarea>
              </div>

              {formData.role === 'doctor' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Specialization</label>
                    <select
                      name="specialization"
                      className="form-input"
                      value={formData.specialization}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Specialization</option>
                      <option value="cardiology">Cardiology</option>
                      <option value="general">General Medicine</option>
                      <option value="pediatrics">Pediatrics</option>
                      <option value="orthopedics">Orthopedics</option>
                      <option value="neurology">Neurology</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Years of Experience</label>
                    <input
                      type="number"
                      name="experience"
                      className="form-input"
                      value={formData.experience}
                      onChange={handleChange}
                      placeholder="Years of experience"
                      min="0"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Medical License Number</label>
                    <input
                      type="text"
                      name="licenseNumber"
                      className="form-input"
                      value={formData.licenseNumber}
                      onChange={handleChange}
                      placeholder="Enter license number"
                      required
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="fade-in">
              <div className="card" style={{ background: 'var(--gray-100)', marginBottom: '20px' }}>
                <h3 style={{ marginBottom: '16px' }}>Review Your Information</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Name</p>
                    <p style={{ fontWeight: '500' }}>{formData.name}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Email</p>
                    <p style={{ fontWeight: '500' }}>{formData.email}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Role</p>
                    <p style={{ fontWeight: '500', textTransform: 'capitalize' }}>{formData.role}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Age</p>
                    <p style={{ fontWeight: '500' }}>{formData.age}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Gender</p>
                    <p style={{ fontWeight: '500', textTransform: 'capitalize' }}>{formData.gender}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Phone</p>
                    <p style={{ fontWeight: '500' }}>{formData.phone}</p>
                  </div>
                </div>

                {formData.role === 'doctor' && (
                  <>
                    <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--gray-300)' }}>
                      <h4 style={{ marginBottom: '12px' }}>Doctor Information</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                          <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Specialization</p>
                          <p style={{ fontWeight: '500', textTransform: 'capitalize' }}>{formData.specialization}</p>
                        </div>
                        <div>
                          <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Experience</p>
                          <p style={{ fontWeight: '500' }}>{formData.experience} years</p>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                />
                <span style={{ fontSize: '14px' }}>
                  I agree to the <a href="#" style={{ color: 'var(--secondary)' }}>Terms of Service</a> and <a href="#" style={{ color: 'var(--secondary)' }}>Privacy Policy</a>
                </span>
              </label>
            </div>
          )}

          {/* Navigation Buttons */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            marginTop: '30px'
          }}>
            {step > 1 && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleBack}
              >
                ← Back
              </button>
            )}
            
            {step < 3 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleNext}
                style={{ marginLeft: 'auto' }}
              >
                Next →
              </button>
            ) : (
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!formData.agreeTerms || loading}
                style={{ marginLeft: 'auto' }}
              >
                {loading ? <i className="fas fa-spinner fa-spin"></i> : 'Create Account'}
              </button>
            )}
          </div>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <span style={{ color: 'var(--gray-600)' }}>Already have an account? </span>
            <Link to="/login" style={{ color: 'var(--secondary)', textDecoration: 'none' }}>
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;