// Book Appointment 
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { format, addDays, isBefore, isAfter } from 'date-fns';

const BookAppointment = ({ user, socket }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showRescheduleOptions, setShowRescheduleOptions] = useState(false);
  
  const [formData, setFormData] = useState({
    patientName: user?.name || '',
    age: '',
    gender: '',
    symptoms: '',
    specialization: '',
    preferredDoctor: '',
    preferredDate: '',
    preferredTime: '',
    appointmentType: 'video'
  });

  // Indian doctors by specialization
  const doctorsBySpecialization = {
    'Cardiology': [
      { id: 'DOC001', name: 'Dr. Rajesh Kumar', experience: 15, available: true },
      { id: 'DOC009', name: 'Dr. Sunita Reddy', experience: 12, available: true }
    ],
    'General Medicine': [
      { id: 'DOC002', name: 'Dr. Priya Sharma', experience: 12, available: true },
      { id: 'DOC010', name: 'Dr. Amit Patel', experience: 10, available: true }
    ],
    'Pediatrics': [
      { id: 'DOC003', name: 'Dr. Vikram Singh', experience: 10, available: true },
      { id: 'DOC011', name: 'Dr. Neha Gupta', experience: 8, available: true }
    ],
    'Gynecology': [
      { id: 'DOC004', name: 'Dr. Anjali Desai', experience: 18, available: true },
      { id: 'DOC012', name: 'Dr. Kavita Joshi', experience: 14, available: true }
    ],
    'Orthopedics': [
      { id: 'DOC005', name: 'Dr. Sanjay Gupta', experience: 20, available: true }
    ],
    'Dermatology': [
      { id: 'DOC006', name: 'Dr. Deepa Patel', experience: 8, available: true }
    ],
    'Neurology': [
      { id: 'DOC007', name: 'Dr. Arjun Reddy', experience: 14, available: true }
    ],
    'Psychiatry': [
      { id: 'DOC008', name: 'Dr. Meera Nair', experience: 11, available: true }
    ]
  };

  const specializations = Object.keys(doctorsBySpecialization);

  // Generate available time slots
  const generateTimeSlots = (date) => {
    const slots = [];
    const startHour = 9; // 9 AM
    const endHour = 17; // 5 PM
    
    for (let hour = startHour; hour <= endHour; hour++) {
      for (let minute of [0, 30]) {
        if (hour === endHour && minute > 0) continue;
        
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        // Randomly mark some slots as unavailable
        const isAvailable = Math.random() > 0.3;
        
        slots.push({
          time,
          available: isAvailable,
          formattedTime: format(new Date().setHours(hour, minute), 'hh:mm a')
        });
      }
    }
    return slots;
  };

  const handleDateChange = (days) => {
    const date = addDays(new Date(), days);
    setFormData({ ...formData, preferredDate: date });
    setAvailableSlots(generateTimeSlots(date));
    setSelectedSlot(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSlotSelect = (slot) => {
    if (!slot.available) {
      toast.error('This slot is no longer available');
      return;
    }
    setSelectedSlot(slot);
    setFormData({ ...formData, preferredTime: slot.time });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (step === 1) {
      if (!formData.age || !formData.gender || !formData.symptoms || !formData.specialization) {
        toast.error('Please fill all required fields');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!formData.preferredDate || !selectedSlot) {
        toast.error('Please select a date and time slot');
        return;
      }
      setStep(3);
    } else {
      setLoading(true);
      
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Randomly simulate doctor unavailability (for demo)
        if (Math.random() > 0.7) {
          setShowRescheduleOptions(true);
          toast.error('Selected doctor is no longer available for this slot');
          setLoading(false);
          return;
        }
        
        toast.success('Appointment booked successfully!');
        socket.emit('appointment-booked', {
          ...formData,
          patientId: user?.id,
          doctorName: doctorsBySpecialization[formData.specialization]
            ?.find(d => d.id === formData.preferredDoctor)?.name || 'Auto-assigned'
        });
        
        setTimeout(() => navigate('/patient'), 2000);
      } catch (error) {
        toast.error('Failed to book appointment');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleReschedule = (option) => {
    if (option === 'change') {
      setStep(2);
      setShowRescheduleOptions(false);
    } else {
      // Auto-assign another available doctor
      const availableDoc = doctorsBySpecialization[formData.specialization]
        ?.find(d => d.id !== formData.preferredDoctor && d.available);
      
      if (availableDoc) {
        setFormData({ ...formData, preferredDoctor: availableDoc.id });
        toast.success(`Auto-assigned to ${availableDoc.name}`);
        setShowRescheduleOptions(false);
        setStep(3);
      } else {
        toast.error('No other doctors available. Please choose a different time.');
        setStep(2);
        setShowRescheduleOptions(false);
      }
    }
  };

  return (
    <div className="container" style={{ maxWidth: '800px', margin: '40px auto' }}>
      <div className="card">
        <h2 style={{ marginBottom: '24px' }}>Book Appointment</h2>

        {/* Progress Steps */}
        <div style={{ 
          display: 'flex',
          justifyContent: 'center',
          gap: '40px',
          marginBottom: '30px'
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
                marginBottom: '8px'
              }}>
                {s}
              </div>
              <span style={{ 
                fontSize: '12px',
                color: s <= step ? 'var(--secondary)' : 'var(--gray-600)'
              }}>
                {s === 1 ? 'Details' : s === 2 ? 'Schedule' : 'Confirm'}
              </span>
            </div>
          ))}
        </div>

        {showRescheduleOptions && (
          <div className="alert alert-warning" style={{ marginBottom: '20px' }}>
            <i className="fas fa-exclamation-triangle"></i>
            <div>
              <strong>Doctor Unavailable!</strong>
              <p style={{ marginTop: '8px' }}>The selected doctor is no longer available. What would you like to do?</p>
              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button 
                  className="btn btn-primary"
                  onClick={() => handleReschedule('change')}
                >
                  Change Date/Time
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => handleReschedule('auto')}
                >
                  Auto-assign Another Doctor
                </button>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <>
              <div className="form-group">
                <label className="form-label">Patient Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.patientName}
                  disabled
                />
              </div>

              <div className="form-group">
                <label className="form-label">Age *</label>
                <input
                  type="number"
                  name="age"
                  className="form-input"
                  value={formData.age}
                  onChange={handleChange}
                  min="1"
                  max="120"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Gender *</label>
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
                <label className="form-label">Symptoms/Reason for Visit *</label>
                <textarea
                  name="symptoms"
                  className="form-input"
                  rows="4"
                  value={formData.symptoms}
                  onChange={handleChange}
                  placeholder="Describe your symptoms or reason for appointment..."
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <label className="form-label">Specialization *</label>
                <select
                  name="specialization"
                  className="form-input"
                  value={formData.specialization}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Specialization</option>
                  {specializations.map(spec => (
                    <option key={spec} value={spec}>{spec}</option>
                  ))}
                </select>
              </div>

              {formData.specialization && (
                <div className="form-group">
                  <label className="form-label">Preferred Doctor (Optional)</label>
                  <select
                    name="preferredDoctor"
                    className="form-input"
                    value={formData.preferredDoctor}
                    onChange={handleChange}
                  >
                    <option value="">Any available doctor</option>
                    {doctorsBySpecialization[formData.specialization]?.map(doc => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name} ({doc.experience} yrs exp)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Appointment Type</label>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="radio"
                      name="appointmentType"
                      value="video"
                      checked={formData.appointmentType === 'video'}
                      onChange={handleChange}
                    />
                    <span><i className="fas fa-video"></i> Video Call</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="radio"
                      name="appointmentType"
                      value="chat"
                      checked={formData.appointmentType === 'chat'}
                      onChange={handleChange}
                    />
                    <span><i className="fas fa-comment"></i> Chat</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="radio"
                      name="appointmentType"
                      value="audio"
                      checked={formData.appointmentType === 'audio'}
                      onChange={handleChange}
                    />
                    <span><i className="fas fa-phone"></i> Audio Call</span>
                  </label>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="form-group">
                <label className="form-label">Select Date</label>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                  <button
                    type="button"
                    className={`btn ${formData.preferredDate === addDays(new Date(), 0) ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => handleDateChange(0)}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    className={`btn ${formData.preferredDate === addDays(new Date(), 1) ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => handleDateChange(1)}
                  >
                    Tomorrow
                  </button>
                  <button
                    type="button"
                    className={`btn ${formData.preferredDate === addDays(new Date(), 2) ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => handleDateChange(2)}
                  >
                    Day After
                  </button>
                </div>
                {formData.preferredDate && (
                  <p style={{ marginBottom: '10px' }}>
                    Selected: {format(formData.preferredDate, 'EEEE, MMMM do, yyyy')}
                  </p>
                )}
              </div>

              {availableSlots.length > 0 && (
                <div className="form-group">
                  <label className="form-label">Available Time Slots</label>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                    gap: '10px'
                  }}>
                    {availableSlots.map((slot, index) => (
                      <button
                        key={index}
                        type="button"
                        className={`btn ${selectedSlot?.time === slot.time ? 'btn-primary' : ''}`}
                        onClick={() => handleSlotSelect(slot)}
                        disabled={!slot.available}
                        style={{
                          background: !slot.available ? 'var(--gray-300)' : 
                                     selectedSlot?.time === slot.time ? 'var(--secondary)' : '',
                          cursor: slot.available ? 'pointer' : 'not-allowed',
                          opacity: slot.available ? 1 : 0.5
                        }}
                      >
                        {slot.formattedTime}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 3 && (
            <div className="card" style={{ background: 'var(--gray-100)', marginBottom: '20px' }}>
              <h3 style={{ marginBottom: '16px' }}>Confirm Appointment Details</h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Patient</p>
                  <p style={{ fontWeight: '500' }}>{formData.patientName}</p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Age/Gender</p>
                  <p style={{ fontWeight: '500' }}>{formData.age} / {formData.gender}</p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Specialization</p>
                  <p style={{ fontWeight: '500' }}>{formData.specialization}</p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Doctor</p>
                  <p style={{ fontWeight: '500' }}>
                    {formData.preferredDoctor ? 
                      doctorsBySpecialization[formData.specialization]
                        ?.find(d => d.id === formData.preferredDoctor)?.name || 'Selected' 
                      : 'Auto-assigned'}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Date</p>
                  <p style={{ fontWeight: '500' }}>{format(formData.preferredDate, 'MMMM do, yyyy')}</p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Time</p>
                  <p style={{ fontWeight: '500' }}>{format(new Date().setHours(...selectedSlot?.time.split(':')), 'hh:mm a')}</p>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Symptoms</p>
                  <p style={{ fontWeight: '500' }}>{formData.symptoms}</p>
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
            {step > 1 && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setStep(step - 1)}
              >
                ← Back
              </button>
            )}
            
            <button
              type="submit"
              className="btn btn-primary"
              style={{ marginLeft: step === 1 ? 'auto' : 0 }}
              disabled={loading}
            >
              {loading ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : step === 3 ? (
                'Confirm Booking'
              ) : (
                'Continue →'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookAppointment;