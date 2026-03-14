import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const ConsultationControls = ({ user, socket }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState('video');
  const [timer, setTimer] = useState(0);
  const [predictedDuration, setPredictedDuration] = useState(20);
  const [isActive, setIsActive] = useState(true);
  
  // FIXED: Single declaration for messages with initial data
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'doctor',
      text: 'Hello Mr. Sharma, I am Dr. Rajesh. How are you feeling?',
      time: new Date(Date.now() - 600000)
    },
    {
      id: 2,
      sender: 'patient',
      text: 'I have been having chest pain for the past 2 days',
      time: new Date(Date.now() - 540000)
    },
    {
      id: 3,
      sender: 'doctor',
      text: 'Can you describe the pain? Is it sharp or dull?',
      time: new Date(Date.now() - 480000)
    },
    {
      id: 4,
      sender: 'patient',
      text: "It's a sharp pain, and it gets worse when I walk",
      time: new Date(Date.now() - 420000)
    }
  ]);
  
  const [newMessage, setNewMessage] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [showPrescription, setShowPrescription] = useState(false);
  const [prescription, setPrescription] = useState({
    diagnosis: '',
    medicines: [],
    notes: '',
    followUp: ''
  });
  const [medicineInput, setMedicineInput] = useState({
    name: '',
    dosage: '',
    frequency: '',
    duration: ''
  });

  const messagesEndRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  // Mock consultation data with Indian patient
  const consultation = {
    id: id,
    patientName: 'Rahul Sharma',
    age: 45,
    gender: 'male',
    symptoms: 'Chest pain, shortness of breath, dizziness',
    emergencyLevel: 3,
    medicalHistory: ['Hypertension', 'Diabetes Type 2'],
    vitals: {
      bp: '140/90',
      hr: '88 bpm',
      temp: '98.6°F',
      spo2: '96%'
    }
  };

  useEffect(() => {
    // Start timer
    const interval = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);

    // Check if consultation is exceeding predicted time
    if (timer > predictedDuration * 60 && timer > 0) {
      socket.emit('consultation-exceeding-time', {
        consultationId: id,
        patientId: consultation.patientName,
        additionalTime: Math.ceil((timer - predictedDuration * 60) / 60)
      });
      
      toast.warning(`Consultation is exceeding predicted time by ${Math.ceil((timer - predictedDuration * 60) / 60)} minutes`);
    }

    // Socket listeners
    socket.on('patient-ended-consultation', () => {
      toast.info('Patient has ended the consultation');
      setTimeout(() => navigate('/doctor'), 3000);
    });

    socket.on('connection-status', (status) => {
      if (status === 'disconnected') {
        toast.error('Connection lost. Reconnecting...');
      }
    });

    return () => {
      clearInterval(interval);
      socket.off('patient-ended-consultation');
      socket.off('connection-status');
    };
  }, [timer, predictedDuration, id, consultation.patientName, socket, navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const message = {
      id: messages.length + 1,
      sender: 'doctor',
      text: newMessage,
      time: new Date()
    };

    setMessages([...messages, message]);
    socket.emit('doctor-message', { consultationId: id, message: newMessage });
    setNewMessage('');
  };

  const handleEndCall = () => {
    if (window.confirm('Are you sure you want to end the consultation?')) {
      socket.emit('doctor-ended-consultation', { consultationId: id });
      toast.success('Consultation ended');
      navigate('/doctor');
    }
  };

  const handleAddMedicine = () => {
    if (!medicineInput.name || !medicineInput.dosage || !medicineInput.frequency) {
      toast.error('Please fill all medicine fields');
      return;
    }

    setPrescription({
      ...prescription,
      medicines: [...prescription.medicines, medicineInput]
    });

    setMedicineInput({
      name: '',
      dosage: '',
      frequency: '',
      duration: ''
    });
  };

  const handleSavePrescription = () => {
    if (!prescription.diagnosis) {
      toast.error('Please add a diagnosis');
      return;
    }

    socket.emit('prescription-saved', {
      consultationId: id,
      patientId: consultation.patientName,
      prescription
    });

    toast.success('Prescription saved successfully');
    setShowPrescription(false);
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    toast.info(isMuted ? 'Microphone unmuted' : 'Microphone muted');
  };

  const handleToggleVideo = () => {
    setIsVideoOff(!isVideoOff);
    toast.info(isVideoOff ? 'Video turned on' : 'Video turned off');
  };

  return (
    <div className="container" style={{ maxWidth: '1400px', margin: '20px auto' }}>
      {/* Consultation Header */}
      <div className="card" style={{ marginBottom: '20px', background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)', color: 'white' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>Consultation with {consultation.patientName}</h2>
            <p>{consultation.age} years • {consultation.gender} • Emergency Level {consultation.emergencyLevel}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '48px', fontWeight: 'bold' }}>
              {formatTime(timer)}
            </div>
            <p>Predicted: {predictedDuration} min</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '20px' }}>
        {/* Main Content - Video/Chat */}
        <div>
          {/* Mode Toggle */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button
              className={`btn ${mode === 'video' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setMode('video')}
            >
              <i className="fas fa-video"></i> Video Call
            </button>
            <button
              className={`btn ${mode === 'chat' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setMode('chat')}
            >
              <i className="fas fa-comment"></i> Chat
            </button>
          </div>

          {mode === 'video' ? (
            <div className="video-container">
              <div className="video-box local">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    background: '#1a1a1a'
                  }}
                />
                {isVideoOff && (
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    color: 'white',
                    textAlign: 'center'
                  }}>
                    <i className="fas fa-video-slash" style={{ fontSize: '48px', marginBottom: '10px' }}></i>
                    <p>Camera is off</p>
                  </div>
                )}
                <span className="video-label">You ({user?.name})</span>
              </div>
              
              <div className="video-box remote">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    background: '#1a1a1a'
                  }}
                />
                <span className="video-label">{consultation.patientName}</span>
              </div>
            </div>
          ) : (
            <div className="chat-container" style={{ height: '500px' }}>
              <div className="chat-messages">
                {messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`chat-message ${msg.sender === 'doctor' ? 'sent' : 'received'}`}
                  >
                    <div className={`message-bubble ${msg.sender === 'doctor' ? 'sent' : ''}`}>
                      <p>{msg.text}</p>
                      <div style={{
                        fontSize: '10px',
                        marginTop: '4px',
                        opacity: 0.7,
                        textAlign: 'right'
                      }}>
                        {format(new Date(msg.time), 'hh:mm a')}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="chat-input">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary">
                  <i className="fas fa-paper-plane"></i>
                </button>
              </form>
            </div>
          )}

          {/* Video Controls */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '20px',
            marginTop: '20px',
            padding: '20px',
            background: 'white',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-md)'
          }}>
            {mode === 'video' && (
              <>
                <button
                  className={`btn ${isMuted ? 'btn-danger' : 'btn-outline'}`}
                  onClick={handleToggleMute}
                  style={{ width: '60px', height: '60px', borderRadius: '50%' }}
                >
                  <i className={`fas fa-microphone${isMuted ? '-slash' : ''}`}></i>
                </button>
                
                <button
                  className={`btn ${isVideoOff ? 'btn-danger' : 'btn-outline'}`}
                  onClick={handleToggleVideo}
                  style={{ width: '60px', height: '60px', borderRadius: '50%' }}
                >
                  <i className={`fas fa-video${isVideoOff ? '-slash' : ''}`}></i>
                </button>
              </>
            )}

            <button
              className="btn btn-danger"
              onClick={handleEndCall}
              style={{ width: '60px', height: '60px', borderRadius: '50%' }}
            >
              <i className="fas fa-phone-slash"></i>
            </button>

            <button
              className="btn btn-primary"
              onClick={() => setShowPrescription(true)}
              style={{ width: '60px', height: '60px', borderRadius: '50%' }}
            >
              <i className="fas fa-prescription"></i>
            </button>
          </div>
        </div>

        {/* Sidebar - Patient Info & Vitals */}
        <div>
          {/* Patient Vitals */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <h4 style={{ marginBottom: '16px' }}>Patient Vitals</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Blood Pressure</p>
                <p style={{ fontSize: '18px', fontWeight: 'bold' }}>{consultation.vitals.bp}</p>
              </div>
              <div>
                <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Heart Rate</p>
                <p style={{ fontSize: '18px', fontWeight: 'bold' }}>{consultation.vitals.hr}</p>
              </div>
              <div>
                <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>Temperature</p>
                <p style={{ fontSize: '18px', fontWeight: 'bold' }}>{consultation.vitals.temp}</p>
              </div>
              <div>
                <p style={{ fontSize: '12px', color: 'var(--gray-600)' }}>SpO2</p>
                <p style={{ fontSize: '18px', fontWeight: 'bold' }}>{consultation.vitals.spo2}</p>
              </div>
            </div>
          </div>

          {/* Medical History */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <h4 style={{ marginBottom: '16px' }}>Medical History</h4>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {consultation.medicalHistory.map((item, index) => (
                <li key={index} style={{ 
                  padding: '8px',
                  background: 'var(--gray-100)',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '4px'
                }}>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Symptoms */}
          <div className="card">
            <h4 style={{ marginBottom: '16px' }}>Symptoms</h4>
            <p>{consultation.symptoms}</p>
          </div>
        </div>
      </div>

      {/* Prescription Modal */}
      {showPrescription && (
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
        }} onClick={() => setShowPrescription(false)}>
          <div className="card" style={{ maxWidth: '600px', width: '90%', maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: '20px' }}>Write Prescription</h3>

            <div className="form-group">
              <label className="form-label">Diagnosis *</label>
              <textarea
                className="form-input"
                rows="3"
                value={prescription.diagnosis}
                onChange={(e) => setPrescription({ ...prescription, diagnosis: e.target.value })}
                placeholder="Enter diagnosis..."
              ></textarea>
            </div>

            <div className="form-group">
              <label className="form-label">Add Medicine</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Medicine name"
                  value={medicineInput.name}
                  onChange={(e) => setMedicineInput({ ...medicineInput, name: e.target.value })}
                />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Dosage (e.g., 500mg)"
                  value={medicineInput.dosage}
                  onChange={(e) => setMedicineInput({ ...medicineInput, dosage: e.target.value })}
                />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Frequency (e.g., 3x daily)"
                  value={medicineInput.frequency}
                  onChange={(e) => setMedicineInput({ ...medicineInput, frequency: e.target.value })}
                />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Duration (e.g., 7 days)"
                  value={medicineInput.duration}
                  onChange={(e) => setMedicineInput({ ...medicineInput, duration: e.target.value })}
                />
              </div>
              <button type="button" className="btn btn-secondary" onClick={handleAddMedicine}>
                <i className="fas fa-plus"></i> Add Medicine
              </button>
            </div>

            {prescription.medicines.length > 0 && (
              <div style={{ marginBottom: '20px' }}>
                <h4>Added Medicines</h4>
                {prescription.medicines.map((med, index) => (
                  <div key={index} style={{
                    padding: '10px',
                    background: 'var(--gray-100)',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: '8px'
                  }}>
                    <strong>{med.name}</strong> - {med.dosage}, {med.frequency}, {med.duration}
                  </div>
                ))}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Additional Notes</label>
              <textarea
                className="form-input"
                rows="3"
                value={prescription.notes}
                onChange={(e) => setPrescription({ ...prescription, notes: e.target.value })}
                placeholder="Any additional instructions..."
              ></textarea>
            </div>

            <div className="form-group">
              <label className="form-label">Follow-up</label>
              <select
                className="form-input"
                value={prescription.followUp}
                onChange={(e) => setPrescription({ ...prescription, followUp: e.target.value })}
              >
                <option value="">No follow-up needed</option>
                <option value="1week">In 1 week</option>
                <option value="2weeks">In 2 weeks</option>
                <option value="1month">In 1 month</option>
                <option value="3months">In 3 months</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button className="btn btn-outline" onClick={() => setShowPrescription(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSavePrescription}>
                Save Prescription
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsultationControls;