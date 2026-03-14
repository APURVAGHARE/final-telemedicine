import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const ConsultationRoom = ({ user, socket }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState('video'); // 'video' or 'chat'
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connected');
  
  const messagesEndRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  // Mock consultation data
  const consultation = {
    id: id,
    doctorName: 'Dr. Rajesh Kumar',
    specialization: 'Cardiology',
    patientName: user?.name || 'Rahul Sharma',
    startTime: new Date(),
    predictedDuration: 20,
    symptoms: 'Chest pain and shortness of breath',
    emergencyLevel: 3
  };

  // Mock chat messages - FIXED with proper quotes
  const mockMessages = [
    {
      id: 1,
      sender: 'doctor',
      text: 'Hello, I am Dr. Rajesh. How are you feeling today?',
      time: new Date(Date.now() - 300000)
    },
    {
      id: 2,
      sender: 'patient',
      text: 'I have been having chest pain for the past 2 days',
      time: new Date(Date.now() - 240000)
    },
    {
      id: 3,
      sender: 'doctor',
      text: 'Is the pain constant or does it come and go?',
      time: new Date(Date.now() - 180000)
    },
    {
      id: 4,
      sender: 'patient',
      text: "It comes and goes, but it's worse when I exercise", // FIXED: Used double quotes
      time: new Date(Date.now() - 120000)
    }
  ];

  useEffect(() => {
    setMessages(mockMessages);
    
    // Timer
    const interval = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);

    // Socket listeners
    socket.on('doctor-ended-consultation', () => {
      toast.info('Doctor has ended the consultation');
      setIsActive(false);
      setTimeout(() => navigate('/patient'), 3000);
    });

    socket.on('connection-status', (status) => {
      setConnectionStatus(status);
      if (status === 'disconnected') {
        toast.error('Connection lost. Reconnecting...');
      }
    });

    // Simulate video stream
    if (mode === 'video' && localVideoRef.current) {
      // In real app, this would be getUserMedia
      console.log('Video stream initialized');
    }

    return () => {
      clearInterval(interval);
      socket.off('doctor-ended-consultation');
      socket.off('connection-status');
    };
  }, []);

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
      sender: 'patient',
      text: newMessage,
      time: new Date()
    };

    setMessages([...messages, message]);
    socket.emit('patient-message', { consultationId: id, message: newMessage });
    setNewMessage('');
  };

  const handleEndCall = () => {
    if (window.confirm('Are you sure you want to end the consultation?')) {
      socket.emit('patient-ended-consultation', { consultationId: id });
      toast.success('Consultation ended');
      navigate('/patient');
    }
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    // In real app, this would mute the audio track
    toast.info(isMuted ? 'Microphone unmuted' : 'Microphone muted');
  };

  const handleToggleVideo = () => {
    setIsVideoOff(!isVideoOff);
    // In real app, this would disable/enable video track
    toast.info(isVideoOff ? 'Video turned on' : 'Video turned off');
  };

  return (
    <div className="container" style={{ maxWidth: '1200px', margin: '20px auto' }}>
      {/* Connection Status */}
      {connectionStatus !== 'connected' && (
        <div className="alert alert-warning" style={{ marginBottom: '20px' }}>
          <i className="fas fa-exclamation-triangle"></i>
          <span> Connection unstable. Reconnecting...</span>
        </div>
      )}

      {/* Consultation Header */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>Consultation with {consultation.doctorName}</h2>
            <p style={{ color: 'var(--gray-600)' }}>{consultation.specialization}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--secondary)' }}>
              {formatTime(timer)}
            </div>
            <p style={{ color: 'var(--gray-600)' }}>Estimated: {consultation.predictedDuration} min</p>
          </div>
        </div>
      </div>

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

      {/* Main Content */}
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
                background: '#1a1a1a',
                transform: isVideoOff ? 'none' : 'scaleX(-1)'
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
            <span className="video-label">{consultation.doctorName}</span>
          </div>
        </div>
      ) : (
        <div className="chat-container">
          <div className="chat-messages">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`chat-message ${msg.sender === 'patient' ? 'sent' : 'received'}`}
              >
                <div className={`message-bubble ${msg.sender === 'patient' ? 'sent' : ''}`}>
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

      {/* Controls */}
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
      </div>

      {/* Symptoms Summary */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h4 style={{ marginBottom: '10px' }}>Consultation Details</h4>
        <p><strong>Symptoms:</strong> {consultation.symptoms}</p>
        <p><strong>Emergency Level:</strong> 
          <span className={`badge badge-${consultation.emergencyLevel >= 4 ? 'danger' : 'warning'}`}>
            Level {consultation.emergencyLevel}
          </span>
        </p>
      </div>
    </div>
  );
};

export default ConsultationRoom;